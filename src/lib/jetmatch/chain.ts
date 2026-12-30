import { prisma } from '@/lib/prisma'

export interface ChainNodeItem {
  id: string
  title: string
  city: string
  image: string
  categoryNameTr: string
  categoryNameEn: string
  ownerId: string
  ownerName: string
}

export interface ThreeWayChain {
  id: string
  myItem: ChainNodeItem
  secondItem: ChainNodeItem // Owner B gives this to Me (or I give myItem to C -> wait: cycle is A wants B, B wants C, C wants A)
  thirdItem: ChainNodeItem
  confidenceScore: number
  sameCityBonus: boolean
}

function itemMatchesWant(
  candidate: { categoryId: string; categorySlug: string; title: string; description: string },
  wants: { categoryId: string | null; categorySlug?: string | null; brand: string | null; model: string | null; isFlexible: boolean }[],
  legacyTargetCategories: string[]
): boolean {
  if (wants.length > 0) {
    for (const w of wants) {
      if (w.categoryId && (w.categoryId === candidate.categoryId || w.categorySlug === candidate.categorySlug)) {
        return true
      }
      if (w.brand && candidate.title.toLowerCase().includes(w.brand.toLowerCase())) {
        return true
      }
      if (w.model && candidate.title.toLowerCase().includes(w.model.toLowerCase())) {
        return true
      }
    }
  }
  if (legacyTargetCategories.length > 0) {
    if (legacyTargetCategories.includes(candidate.categorySlug) || legacyTargetCategories.includes(candidate.categoryId)) {
      return true
    }
  }
  return false
}

/**
 * Finds 3-way barter cycles (JetChain):
 * - User A (currentUser) wants Item B (owned by User B)
 * - User B wants Item C (owned by User C)
 * - User C wants Item A (owned by User A)
 * Result: A -> C, C -> B, B -> A (everyone gets what they want without cash!)
 */
export async function findThreeWayChainsForUser(userId: string, limit = 8): Promise<ThreeWayChain[]> {
  const allAvailable = await prisma.item.findMany({
    where: { status: 'AVAILABLE' },
    include: {
      category: { select: { id: true, slug: true, nameTr: true, nameEn: true } },
      wants: {
        include: { category: { select: { slug: true } } },
      },
      user: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 150,
  })

  const myItems = allAvailable.filter(i => i.userId === userId)
  const otherItems = allAvailable.filter(i => i.userId !== userId)

  if (myItems.length === 0 || otherItems.length < 2) {
    return []
  }

  const normalized = allAvailable.map(i => ({
    raw: i,
    categoryId: i.categoryId,
    categorySlug: i.category.slug,
    title: i.title,
    description: i.description,
    wants: i.wants.map(w => ({
      categoryId: w.categoryId,
      categorySlug: w.category?.slug || null,
      brand: w.brand,
      model: w.model,
      isFlexible: w.isFlexible,
    })),
    legacyTargetCategories: i.targetCategories || [],
  }))

  const myNorm = normalized.filter(n => n.raw.userId === userId)
  const otherNorm = normalized.filter(n => n.raw.userId !== userId)

  const chains: ThreeWayChain[] = []
  const seenKeys = new Set<string>()

  for (const a of myNorm) {
    // Items B that A wants
    const wantedByA = otherNorm.filter(b =>
      itemMatchesWant(b, a.wants, a.legacyTargetCategories)
    )

    for (const b of wantedByA) {
      // Items C (different owner from A and B) that B wants AND C wants A
      for (const c of otherNorm) {
        if (c.raw.userId === b.raw.userId || c.raw.id === b.raw.id) continue

        const bWantsC = itemMatchesWant(c, b.wants, b.legacyTargetCategories)
        if (!bWantsC) continue

        const cWantsA = itemMatchesWant(a, c.wants, c.legacyTargetCategories)
        if (!cWantsA) continue

        const key = `${a.raw.id}:${b.raw.id}:${c.raw.id}`
        if (seenKeys.has(key)) continue
        seenKeys.add(key)

        const sameCityBonus =
          a.raw.city.toLowerCase() === b.raw.city.toLowerCase() &&
          b.raw.city.toLowerCase() === c.raw.city.toLowerCase()

        const confidenceScore = sameCityBonus ? 94 : 84

        const toNode = (n: typeof a): ChainNodeItem => ({
          id: n.raw.id,
          title: n.raw.title,
          city: n.raw.city,
          image: n.raw.images?.[0] || '',
          categoryNameTr: n.raw.category.nameTr,
          categoryNameEn: n.raw.category.nameEn,
          ownerId: n.raw.user.id,
          ownerName: n.raw.user.name,
        })

        chains.push({
          id: key,
          myItem: toNode(a),
          secondItem: toNode(b),
          thirdItem: toNode(c),
          confidenceScore,
          sameCityBonus,
        })

        if (chains.length >= limit) {
          return chains.sort((x, y) => y.confidenceScore - x.confidenceScore)
        }
      }
    }
  }

  return chains.sort((x, y) => y.confidenceScore - x.confidenceScore)
}
