import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/require-user'
import { findThreeWayChainsForUser } from '@/lib/jetmatch/chain'

export async function GET() {
  const { user, errorResponse } = await requireUser()
  if (errorResponse) return errorResponse

  try {
    const chains = await findThreeWayChainsForUser(user!.id, 8)
    return NextResponse.json({
      success: true,
      data: chains,
      meta: { count: chains.length },
    })
  } catch (error) {
    console.error('GET /api/jetmatch/chains error:', error)
    return NextResponse.json(
      { success: false, error: { code: 'CHAIN_ERROR', message: 'Zincirleme eşleşmeler hesaplanamadı.' } },
      { status: 500 }
    )
  }
}
