'use client'

import React, { useState } from 'react'
import { Leaf, Share2, Check, Recycle } from 'lucide-react'
import { useLanguage } from '@/i18n'
import { useAuth } from '@/context/auth-context'

export function EcoShareCard() {
  const { language } = useLanguage()
  const isEn = language === 'en'
  const { user } = useAuth()
  const [copied, setCopied] = useState(false)

  if (!user) return null

  const completed = user.completedSwaps || 0
  const co2Kg = Math.round(completed * 14.5)
  const wasteKg = (completed * 2.4).toFixed(1)

  const handleShare = async () => {
    const shareText = isEn
      ? `I completed ${completed} zero-cash swaps on JetSwap, saving ~${co2Kg} kg of CO₂ and keeping ${wasteKg} kg of items in circulation! 🌱 https://jetswap.com.tr/users/${user.id}`
      : `JetSwap'te ${completed} nakitsiz takas tamamlayarak ~${co2Kg} kg CO₂ salınımını önledim ve ${wasteKg} kg eşyayı döngüsel ekonomide tuttum! 🌱 https://jetswap.com.tr/users/${user.id}`

    try {
      if (navigator.share) {
        await navigator.share({ title: 'JetSwap Eco Impact', text: shareText })
      } else {
        await navigator.clipboard.writeText(shareText)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch {}
  }

  return (
    <div className="rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50/70 to-emerald-50 dark:from-emerald-950/40 dark:via-teal-950/30 dark:to-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-600/20">
          <Leaf className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-black text-emerald-950 dark:text-emerald-200">
              {isEn ? 'Your Circular Economy Impact' : 'Döngüsel Ekonomi & Sıfır Atık Karnen'}
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-300 text-[10px] font-black">
              <Recycle className="w-3 h-3" />
              {completed} {isEn ? 'Swaps' : 'Takas'}
            </span>
          </div>
          <p className="text-xs text-emerald-800/90 dark:text-emerald-300/80 mt-0.5">
            {completed > 0
              ? (isEn
                  ? `Estimated ~${co2Kg} kg CO₂ saved and ${wasteKg} kg of goods kept in use.`
                  : `Tahmini ~${co2Kg} kg CO₂ tasarrufu sağladın ve ${wasteKg} kg eşyayı atık olmaktan kurtardın.`)
              : (isEn
                  ? 'Complete your first zero-cash swap to earn your circular economy impact badge!'
                  : 'İlk nakitsiz takasını tamamla, sıfır atık ve CO₂ tasarruf rozetini kazan!')}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleShare}
        className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-emerald-300 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-zinc-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold transition-colors cursor-pointer"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
        <span>{copied ? (isEn ? 'Copied!' : 'Kopyalandı!') : (isEn ? 'Share Impact' : 'Etkini Paylaş')}</span>
      </button>
    </div>
  )
}
