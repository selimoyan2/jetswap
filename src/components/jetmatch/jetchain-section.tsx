'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { GitBranch, ArrowRight, MapPin, Sparkles, Loader2, ExternalLink } from 'lucide-react'
import { useLanguage } from '@/i18n'
import type { ThreeWayChain } from '@/lib/jetmatch/chain'

export function JetChainSection() {
  const { language } = useLanguage()
  const isEn = language === 'en'
  const [chains, setChains] = useState<ThreeWayChain[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    fetch('/api/jetmatch/chains')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (mounted && data?.success && Array.isArray(data.data)) {
          setChains(data.data)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => { mounted = false }
  }, [])

  return (
    <section className="mt-10 rounded-3xl bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/70 dark:from-emerald-950/30 dark:via-zinc-900 dark:to-teal-950/20 border border-emerald-200/80 dark:border-emerald-900/50 p-6 sm:p-7 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-black uppercase tracking-wider mb-2">
            <GitBranch className="w-3.5 h-3.5" />
            <span>JetChain — {isEn ? '3-Way Barter Engine' : '3\'lü Zincirleme Takas'}</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-zinc-100">
            {isEn ? 'Multi-Party Swap Cycles Detected for You' : 'Senin İçin Bulunan 3\'lü Takas Döngüleri'}
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
            {isEn
              ? 'Even when a direct 1-on-1 match does not exist, JetChain discovers 3-way loops where everyone gets what they want without cash.'
              : 'Doğrudan 1\'e 1 eşleşme olmasa bile JetChain, 3 kişinin karşılıklı isteklerini birleştirerek herkesin aradığı eşyaya nakitsiz ulaşmasını sağlar.'}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
          <span>{isEn ? 'Scanning 3-way swap graph...' : '3\'lü takas ağı taranıyor...'}</span>
        </div>
      ) : chains.length === 0 ? (
        <div className="p-6 rounded-2xl bg-white/80 dark:bg-zinc-900/70 border border-dashed border-zinc-300 dark:border-zinc-700 text-center text-xs text-zinc-500 dark:text-zinc-400">
          {isEn
            ? 'No 3-way cycle detected yet. Add structured "What I Want" preferences to your listings to unlock JetChain loops.'
            : 'Henüz 3\'lü takas döngüsü oluşmadı. İlanlarınıza "Karşılığında Ne İstiyorum?" tercihleri ekledikçe JetChain döngüleri otomatik keşfedilir.'}
        </div>
      ) : (
        <div className="space-y-4">
          {chains.map(chain => (
            <div
              key={chain.id}
              className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 sm:p-5 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[11px] font-black">
                    <Sparkles className="w-3 h-3" />
                    %{chain.confidenceScore} {isEn ? 'Cycle Match' : 'Döngü Uyumu'}
                  </span>
                  {chain.sameCityBonus && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                      <MapPin className="w-3 h-3" />
                      {isEn ? 'All in same city' : 'Üçü de aynı şehirde'}
                    </span>
                  )}
                </div>
                <Link
                  href={`/items/${chain.secondItem.id}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <span>{isEn ? 'Inspect Target Listing' : 'Hedef İlanı İncele'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* 3-Node Visual Loop */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
                {/* Node A: You */}
                <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400">
                      1. {isEn ? 'Your Item' : 'Senin Eşyan'}
                    </span>
                    <p className="text-xs font-extrabold text-zinc-900 dark:text-zinc-100 mt-1 line-clamp-1">
                      {chain.myItem.title}
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{chain.myItem.city}</p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-emerald-200/60 dark:border-emerald-800/50 text-[10px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                    <span>{isEn ? 'Goes to' : 'Gideceği kişi'}: {chain.thirdItem.ownerName}</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>

                {/* Node B: What you get */}
                <Link
                  href={`/items/${chain.secondItem.id}`}
                  className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-black uppercase text-amber-600 dark:text-amber-400">
                      2. {isEn ? 'You Receive' : 'Sana Gelecek Eşya'} ({chain.secondItem.ownerName})
                    </span>
                    <p className="text-xs font-extrabold text-zinc-900 dark:text-zinc-100 mt-1 line-clamp-1">
                      {chain.secondItem.title}
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{chain.secondItem.city}</p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-[10px] font-bold text-zinc-600 dark:text-zinc-400 flex items-center gap-1">
                    <span>{isEn ? 'Wants' : 'İstediği'}: {chain.thirdItem.title}</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </Link>

                {/* Node C: Bridge */}
                <Link
                  href={`/items/${chain.thirdItem.id}`}
                  className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-black uppercase text-teal-600 dark:text-teal-400">
                      3. {isEn ? 'Bridge Partner' : 'Köprü Takasçı'} ({chain.thirdItem.ownerName})
                    </span>
                    <p className="text-xs font-extrabold text-zinc-900 dark:text-zinc-100 mt-1 line-clamp-1">
                      {chain.thirdItem.title}
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{chain.thirdItem.city}</p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-[10px] font-bold text-zinc-600 dark:text-zinc-400 flex items-center gap-1">
                    <span>{isEn ? 'Wants your item!' : 'Senin eşyanı istiyor!'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
