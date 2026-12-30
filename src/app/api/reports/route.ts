import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/require-user'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  const { user, errorResponse } = await requireUser()
  if (errorResponse) return errorResponse

  try {
    const body = (await request.json()) as {
      reportedUserId?: string
      itemId?: string
      category?: string
      details?: string
    }

    const details = typeof body.details === 'string' ? body.details.trim() : ''
    const category = typeof body.category === 'string' ? body.category.trim() : 'OTHER'

    if (details.length < 15 || details.length > 2000) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_DETAILS',
            message: 'Şikayet açıklaması 15-2000 karakter arasında olmalıdır.',
          },
        },
        { status: 400 }
      )
    }

    // Record report reliably in admin notifications without requiring schema migration
    const admins = await prisma.user.findMany({
      where: { role: 'ADMIN' },
      select: { id: true },
      take: 5,
    })

    const href = body.itemId ? `/items/${body.itemId}` : '/admin'
    const summaryTitle = `[Rapor: ${category}] Yeni kullanıcı bildirimi`
    const summaryMsg = `Raporlayan: ${user!.name || user!.email} | Hedef: ${body.reportedUserId || 'N/A'} | Detay: ${details.slice(0, 300)}`

    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map((adm) => ({
          userId: adm.id,
          type: 'NEW_MESSAGE' as const,
          title: summaryTitle,
          message: summaryMsg,
          href,
        })),
      })
    }

    console.info('[JETSWAP_REPORT]', {
      reporterId: user!.id,
      reportedUserId: body.reportedUserId,
      itemId: body.itemId,
      category,
      details,
      createdAt: new Date().toISOString(),
    })

    return NextResponse.json(
      {
        success: true,
        data: {
          id: `rep-${Date.now()}`,
          status: 'RECEIVED',
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('POST /api/reports error:', error)
    return NextResponse.json(
      {
        success: false,
        error: { code: 'SERVER_ERROR', message: 'Bildirim gönderilirken bir hata oluştu.' },
      },
      { status: 500 }
    )
  }
}
