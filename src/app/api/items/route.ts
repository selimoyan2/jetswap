import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/require-user'
import { detectCashKeywords } from '@/lib/cashFilter'
import { resolveCategoryId } from '@/lib/categories'
import { 
  validateWants, 
  normalizeWants, 
  convertLegacyToWants, 
  syncLegacyFromWants 
} from '@/lib/wants'
import { ItemCondition, TradeMethod, Prisma } from '@prisma/client'

import { getJetTrustForUser } from '@/lib/jettrust/service'

// GET /api/items - Fetch public available swap listings with pagination & filtering
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const categoryParam = searchParams.get('category')
  const country = searchParams.get('country')
  const city = searchParams.get('city')
  const search = searchParams.get('search')
  const userId = searchParams.get('userId')
  const timeScope = searchParams.get('timeScope')
  const userCity = searchParams.get('userCity')
  const conditionParam = searchParams.get('condition') as ItemCondition | null
  const tradeMethodParam = searchParams.get('tradeMethod') as TradeMethod | null
  
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '20', 10) || 20))
  const skip = (page - 1) * limit

  try {
    const whereClause: Prisma.ItemWhereInput = {
      status: 'AVAILABLE'
    }

    if (userId) {
      whereClause.userId = userId
    }

    if (categoryParam && categoryParam !== 'all') {
      whereClause.OR = [
        { categoryId: categoryParam },
        { category: { slug: categoryParam } },
        { wants: { some: { categoryId: categoryParam } } },
        { wants: { some: { category: { slug: categoryParam } } } }
      ]
    }

    if (country && country !== 'all' && country !== 'GLOBAL') {
      whereClause.country = { equals: country.trim().toUpperCase(), mode: 'insensitive' }
    }

    if (city && city !== 'all') {
      whereClause.city = { contains: city, mode: 'insensitive' }
    }

    if (conditionParam && ['BRAND_NEW', 'LIKE_NEW', 'GOOD', 'FAIR'].includes(conditionParam)) {
      whereClause.condition = conditionParam
    }

    if (tradeMethodParam && ['HAND_TO_HAND', 'CARGO_ONLY', 'BOTH'].includes(tradeMethodParam)) {
      whereClause.tradeMethod = tradeMethodParam
    }

    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0)
    const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000)
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    if (timeScope === 'today') {
      whereClause.createdAt = { gte: startOfToday }
    } else if (timeScope === 'yesterday') {
      whereClause.createdAt = { gte: startOfYesterday, lt: startOfToday }
    } else if (timeScope === '7days') {
      whereClause.createdAt = { gte: sevenDaysAgo }
    } else if (timeScope === '30days') {
      whereClause.createdAt = { gte: thirtyDaysAgo }
    }

    if (search && search.trim() !== '') {
      const q = search.trim()
      const searchCondition: Prisma.ItemWhereInput = {
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { targetDescription: { contains: q, mode: 'insensitive' } },
          { wants: { some: { brand: { contains: q, mode: 'insensitive' } } } },
          { wants: { some: { model: { contains: q, mode: 'insensitive' } } } },
          { wants: { some: { keywords: { contains: q, mode: 'insensitive' } } } },
        ]
      }
      const existingAnd = Array.isArray(whereClause.AND)
        ? whereClause.AND
        : whereClause.AND
        ? [whereClause.AND]
        : []
      whereClause.AND = [...existingAnd, searchCondition]
    }

    const [total, items, countToday, countYesterday, countWeek, countMonth, countAll, countCity] = await Promise.all([
      prisma.item.count({ where: whereClause }),
      prisma.item.findMany({
        where: whereClause,
        include: {
          category: {
            select: {
              id: true,
              slug: true,
              nameTr: true,
              nameEn: true,
              icon: true,
            }
          },
          wants: {
            select: {
              id: true,
              brand: true,
              model: true,
              minimumCondition: true,
              isFlexible: true,
              priority: true,
              category: {
                select: {
                  id: true,
                  slug: true,
                  nameTr: true,
                  nameEn: true,
                }
              }
            },
            take: 3,
            orderBy: { priority: 'asc' }
          },
          user: {
            select: {
              id: true,
              name: true,
              avatar: true,
              rating: true,
              reviewCount: true,
              city: true,
              country: true,
              createdAt: true,
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.item.count({ where: { status: 'AVAILABLE', createdAt: { gte: startOfToday } } }),
      prisma.item.count({ where: { status: 'AVAILABLE', createdAt: { gte: startOfYesterday, lt: startOfToday } } }),
      prisma.item.count({ where: { status: 'AVAILABLE', createdAt: { gte: sevenDaysAgo } } }),
      prisma.item.count({ where: { status: 'AVAILABLE', createdAt: { gte: thirtyDaysAgo } } }),
      prisma.item.count({ where: { status: 'AVAILABLE' } }),
      userCity && userCity !== 'all'
        ? prisma.item.count({ where: { status: 'AVAILABLE', city: { contains: userCity, mode: 'insensitive' } } })
        : Promise.resolve(0),
    ])

    // Batch resolve JetTrust and completed trades for distinct user IDs
    const uniqueUserIds = Array.from(new Set(items.map((i) => i.userId).filter(Boolean)))
    const trustMap = new Map<string, { score: number; completedSwaps: number; verifiedSwapper: boolean }>()

    await Promise.all(
      uniqueUserIds.map(async (uId) => {
        try {
          const trust = await getJetTrustForUser(uId)
          if (trust) {
            trustMap.set(uId, {
              score: trust.score,
              completedSwaps: trust.signals.completedTrades,
              verifiedSwapper: trust.score >= 80 || trust.signals.completedTrades >= 3,
            })
          }
        } catch (err) {
          console.warn(`Failed to resolve JetTrust for user ${uId}:`, err)
        }
      })
    )

    const enrichedItems = items.map((item) => {
      const trust = trustMap.get(item.userId)
      return {
        ...item,
        user: item.user
          ? {
              ...item.user,
              jetTrust: trust ? trust.score : 50,
              completedSwaps: trust ? trust.completedSwaps : 0,
              verifiedSwapper: trust ? trust.verifiedSwapper : false,
            }
          : null,
      }
    })

    return NextResponse.json({
      success: true,
      data: enrichedItems,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      scopeCounts: {
        today: countToday,
        yesterday: countYesterday,
        week: countWeek,
        month: countMonth,
        all: countAll,
        city: countCity,
        nearby: 0
      }
    })
  } catch (error) {
    console.error('Error fetching items from database:', error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'FETCH_ERROR',
          message: 'İlanlar yüklenirken bir hata oluştu.'
        },
        data: []
      },
      { status: 500 }
    )
  }
}

const VALID_CONDITIONS: ItemCondition[] = ['BRAND_NEW', 'LIKE_NEW', 'GOOD', 'FAIR']
const VALID_TRADE_METHODS: TradeMethod[] = ['HAND_TO_HAND', 'CARGO_ONLY', 'BOTH']
const VALID_VALUE_TIERS = ['LOW', 'MEDIUM', 'HIGH', 'PREMIUM']

// POST /api/items - Create a new item listing with structured wants & transactional write
export async function POST(request: Request) {
  // 1. Authenticate user
  const { user, errorResponse } = await requireUser()
  if (errorResponse) return errorResponse

  try {
    let body: {
      title?: string
      description?: string
      categoryId?: string
      condition?: ItemCondition
      tradeMethod?: TradeMethod
      images?: string[]
      country?: string
      city?: string
      wants?: import('@/lib/wants').StructuredWantInput[]
      targetCategories?: string[]
      targetDescription?: string
      valueTier?: string
    }
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_JSON',
            message: 'Geçersiz istek gövdesi.'
          }
        },
        { status: 400 }
      )
    }

    const {
      title,
      description,
      categoryId,
      condition,
      tradeMethod,
      images,
      country = 'TR',
      city,
      wants,
      targetCategories,
      targetDescription,
      valueTier = 'MEDIUM',
    } = body || {}

    // 2. Server-side validation
    if (!title || typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 120) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_TITLE',
            message: 'İlan başlığı 3 ile 120 karakter arasında olmalıdır.'
          }
        },
        { status: 400 }
      )
    }

    if (!description || typeof description !== 'string' || description.trim().length < 10 || description.trim().length > 5000) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_DESCRIPTION',
            message: 'İlan açıklaması en az 10 karakter olmalıdır.'
          }
        },
        { status: 400 }
      )
    }

    if (!city || typeof city !== 'string' || !city.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'MISSING_CITY',
            message: 'Şehir alanı zorunludur.'
          }
        },
        { status: 400 }
      )
    }

    // 3. Process wants & legacy fallbacks
    let rawWants = wants
    if (!rawWants || (Array.isArray(rawWants) && rawWants.length === 0)) {
      // Legacy conversion fallback
      rawWants = convertLegacyToWants(targetCategories, targetDescription)
    }

    // Validate structured wants
    const wantValidation = validateWants(rawWants)
    if (!wantValidation.isValid) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_WANTS',
            message: wantValidation.errors[0]?.message || 'Geçersiz takas istekleri.'
          }
        },
        { status: 400 }
      )
    }

    // 4. Zero-Cash Prevention (PRD Madde 38)
    const wantsText = Array.isArray(rawWants)
      ? rawWants.map(w => `${w.brand || ''} ${w.model || ''} ${w.keywords || ''} ${w.note || ''}`).join(' ')
      : ''
    const combinedText = `${title} ${description} ${targetDescription || ''} ${wantsText}`
    const cashCheck = detectCashKeywords(combinedText)
    if (cashCheck.hasCashViolation) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'CASH_VIOLATION',
            message: cashCheck.warningMessage || 'Nakit veya para talebi içeren ilanlara izin verilmez.',
            matchedWords: cashCheck.matchedWords
          }
        },
        { status: 422 }
      )
    }

    // 5. Resolve Item Category
    const resolvedCatId = categoryId ? await resolveCategoryId(categoryId) : null
    if (!resolvedCatId) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_CATEGORY',
            message: 'Geçerli bir kategori seçiniz.'
          }
        },
        { status: 400 }
      )
    }

    // 6. Condition and TradeMethod enum checks
    const mappedCondition: ItemCondition = (condition && VALID_CONDITIONS.includes(condition)) ? condition : 'GOOD'
    const mappedTradeMethod: TradeMethod = (tradeMethod && VALID_TRADE_METHODS.includes(tradeMethod)) ? tradeMethod : 'BOTH'
    const mappedValueTier = (valueTier && VALID_VALUE_TIERS.includes(valueTier)) ? valueTier : 'MEDIUM'

    // 7. Image validation
    let safeImages: string[] = []
    if (Array.isArray(images)) {
      safeImages = images
        .filter(img => typeof img === 'string' && img.trim().length > 0)
        .slice(0, 10)
    }
    if (safeImages.length === 0) {
      safeImages = ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80']
    }

    // 8. Normalize wants and derive synchronized legacy fields
    const normalizedWants = await normalizeWants(rawWants)
    const { targetCategories: syncedCats, targetDescription: syncedDesc } = syncLegacyFromWants(rawWants, targetDescription)

    // 9. Transactional create of Item + ItemWant records
    const createdItem = await prisma.$transaction(async (tx) => {
      return await tx.item.create({
        data: {
          userId: user!.id,
          title: title.trim(),
          description: description.trim(),
          categoryId: resolvedCatId,
          condition: mappedCondition,
          tradeMethod: mappedTradeMethod,
          images: safeImages,
          country: typeof country === 'string' ? country.trim() : 'TR',
          city: city.trim(),
          targetCategories: syncedCats,
          targetDescription: syncedDesc,
          valueTier: mappedValueTier,
          status: 'AVAILABLE',
          wants: {
            create: normalizedWants
          }
        },
        include: {
          category: true,
          wants: {
            include: {
              category: true
            },
            orderBy: { priority: 'asc' }
          },
          user: {
            select: {
              id: true,
              name: true,
              avatar: true,
              city: true,
              country: true,
              rating: true,
              reviewCount: true,
              createdAt: true,
            }
          }
        }
      })
    })

    return NextResponse.json(
      {
        success: true,
        data: createdItem
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating item in database:', error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'CREATE_ERROR',
          message: 'İlan kaydedilirken bir sunucu hatası oluştu.'
        }
      },
      { status: 500 }
    )
  }
}
