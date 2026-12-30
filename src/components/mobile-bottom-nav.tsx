'use client'

import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Compass, Sparkles, Plus, ArrowLeftRight, User } from 'lucide-react'
import { useLanguage } from '@/i18n'

interface MobileBottomNavProps {
  onOpenCreateItem?: () => void
  onOpenSwaps?: () => void
  onOpenPortfolio?: () => void
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  onOpenCreateItem,
  onOpenPortfolio,
}) => {
  const { t } = useLanguage()
  const router = useRouter()

  const handleCreateItem = () => {
    if (onOpenCreateItem) {
      onOpenCreateItem()
    } else {
      router.push('/items/new')
    }
  }

  const handlePortfolio = () => {
    if (onOpenPortfolio) {
      onOpenPortfolio()
    } else {
      router.push('/profile/items')
    }
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 px-3 py-2 flex items-center justify-around md:hidden shadow-lg transition-colors">
      {/* Keşfet */}
      <Link href="/#kesfet" className="flex flex-col items-center gap-1 text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400">
        <Compass className="w-5 h-5" />
        <span className="text-[10px] font-bold">{t.bottomNav.explore}</span>
      </Link>

      {/* JetMatch */}
      <Link href="/jetmatch" className="flex flex-col items-center gap-1 text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400">
        <Sparkles className="w-5 h-5 text-amber-500" />
        <span className="text-[10px] font-bold">{t.bottomNav.jetMatch}</span>
      </Link>

      {/* Center (+) CTA Button -> /items/new */}
      <button
        onClick={handleCreateItem}
        className="-mt-5 w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/40 hover:scale-105 active:scale-95 transition-all cursor-pointer"
        title={t.bottomNav.addListing}
      >
        <Plus className="w-6 h-6 stroke-[2.5]" />
      </button>

      {/* Takaslarım - Canonical /offers */}
      <Link
        href="/offers"
        className="flex flex-col items-center gap-1 text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer relative"
      >
        <ArrowLeftRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
        <span className="text-[10px] font-bold">{t.bottomNav.swaps}</span>
      </Link>

      {/* Profil / Portföy -> /profile/items */}
      <button
        onClick={handlePortfolio}
        className="flex flex-col items-center gap-1 text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer"
      >
        <User className="w-5 h-5" />
        <span className="text-[10px] font-bold">{t.bottomNav.profile}</span>
      </button>
    </div>
  )
}
