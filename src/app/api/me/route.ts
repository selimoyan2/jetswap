import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAuthUser, requireUser } from '@/lib/require-user'
import { getJetTrustForUser } from '@/lib/jettrust'

export async function GET() {
  try {
    const authUser = await getAuthUser()
    if (!authUser) {
      return NextResponse.json({ success: true, data: null })
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        avatar: true,
        bio: true,
        country: true,
        city: true,
        rating: true,
        reviewCount: true,
        createdAt: true,
      },
    })

    if (!dbUser) {
      return NextResponse.json({ success: true, data: null })
    }

    let jetTrust = 50
    let completedSwaps = 0
    let verifiedSwapper = false

    try {
      const trustRes = await getJetTrustForUser(dbUser.id)
      if (trustRes) {
        jetTrust = trustRes.score
        completedSwaps = trustRes.signals.completedTrades
        verifiedSwapper = trustRes.score >= 70
      }
    } catch {
      // Fallback safely if trust calculation fails
    }

    return NextResponse.json({
      success: true,
      data: {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
        phone: dbUser.phone || '',
        avatar: dbUser.avatar || '',
        bio: dbUser.bio || '',
        country: dbUser.country || 'TR',
        city: dbUser.city || 'İstanbul',
        district: '',
        rating: dbUser.rating ?? 5.0,
        reviewCount: dbUser.reviewCount ?? 0,
        jetTrust,
        verifiedSwapper,
        completedSwaps,
        createdAt: dbUser.createdAt.toISOString(),
      },
    })
  } catch (error) {
    console.error('GET /api/me error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Kullanıcı bilgileri alınamadı.' } },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  const { user, errorResponse } = await requireUser()
  if (errorResponse) return errorResponse

  try {
    const body = (await request.json()) as {
      name?: string
      phone?: string
      country?: string
      city?: string
      bio?: string
      avatar?: string
    }

    const updateData: {
      name?: string
      phone?: string | null
      country?: string
      city?: string
      bio?: string | null
      avatar?: string | null
    } = {}

    if (typeof body.name === 'string') {
      const trimmed = body.name.trim()
      if (trimmed.length < 2 || trimmed.length > 80) {
        return NextResponse.json(
          { success: false, error: { code: 'INVALID_NAME', message: 'Ad Soyad 2-80 karakter arasında olmalıdır.' } },
          { status: 400 }
        )
      }
      updateData.name = trimmed
    }

    if (typeof body.phone === 'string') {
      const trimmed = body.phone.trim()
      updateData.phone = trimmed.length > 0 ? trimmed.slice(0, 30) : null
    }

    if (typeof body.country === 'string' && body.country.trim().length > 0) {
      updateData.country = body.country.trim().slice(0, 10)
    }

    if (typeof body.city === 'string' && body.city.trim().length > 0) {
      updateData.city = body.city.trim().slice(0, 80)
    }

    if (typeof body.bio === 'string') {
      updateData.bio = body.bio.trim().slice(0, 500) || null
    }

    if (typeof body.avatar === 'string') {
      const trimmed = body.avatar.trim()
      if (trimmed === '' || trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('data:image/')) {
        updateData.avatar = trimmed || null
      }
    }

    const updated = await prisma.user.update({
      where: { id: user!.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        avatar: true,
        bio: true,
        country: true,
        city: true,
        rating: true,
        reviewCount: true,
        createdAt: true,
      },
    })

    let jetTrust = 50
    let completedSwaps = 0
    let verifiedSwapper = false
    try {
      const trustRes = await getJetTrustForUser(updated.id)
      if (trustRes) {
        jetTrust = trustRes.score
        completedSwaps = trustRes.signals.completedTrades
        verifiedSwapper = trustRes.score >= 70
      }
    } catch {}

    return NextResponse.json({
      success: true,
      data: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        phone: updated.phone || '',
        avatar: updated.avatar || '',
        bio: updated.bio || '',
        country: updated.country || 'TR',
        city: updated.city || 'İstanbul',
        district: '',
        rating: updated.rating ?? 5.0,
        reviewCount: updated.reviewCount ?? 0,
        jetTrust,
        verifiedSwapper,
        completedSwaps,
        createdAt: updated.createdAt.toISOString(),
      },
    })
  } catch (error) {
    console.error('PATCH /api/me error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'UPDATE_ERROR', message: 'Profil güncellenirken bir hata oluştu.' } },
      { status: 500 }
    )
  }
}
