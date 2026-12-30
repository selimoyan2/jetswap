'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Search, Shield, Zap, Sparkles, Globe } from 'lucide-react'
import { GLOBAL_COUNTRIES, getCitiesForCountry } from '@/data/locations'
import { Category } from '@/types'
import { useLanguage } from '@/i18n'

interface HeroProps {
  categories?: Category[]
  searchQuery: string
  setSearchQuery: (val: string) => void
  selectedCategory: string
  setSelectedCategory: (val: string) => void
  selectedCountry?: string
  setSelectedCountry?: (val: string) => void
  selectedCity: string
  setSelectedCity: (val: string) => void
  selectedDistrict?: string
  setSelectedDistrict?: (val: string) => void
  onOpenCreateItem: () => void
}

export const Hero: React.FC<HeroProps> = ({
  categories: categoriesProp,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedCountry = 'all',
  setSelectedCountry,
  selectedCity,
  setSelectedCity,
  setSelectedDistrict,
  onOpenCreateItem,
}) => {
  const { language, t } = useLanguage()
  const isEn = language === 'en'
  const [categoriesList, setCategoriesList] = useState<Category[]>(categoriesProp || [])

  useEffect(() => {
    if (categoriesProp && categoriesProp.length > 0) {
      setCategoriesList(categoriesProp)
      return
    }

    let isMounted = true
    fetch('/api/categories')
      .then(res => res.json())
      .then(res => {
        if (isMounted && res.success && Array.isArray(res.data)) {
          setCategoriesList(res.data)
        }
      })
      .catch(() => {})

    return () => { isMounted = false }
  }, [categoriesProp])

  const availableCities = useMemo(() => {
    if (!selectedCountry || selectedCountry === 'all' || selectedCountry === 'GLOBAL') {
      return []
    }
    return getCitiesForCountry(selectedCountry)
  }, [selectedCountry])

  return (
    <section className="relative pt-8 pb-12 overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-emerald-100/50 dark:from-emerald-950/30 via-teal-50/20 dark:via-transparent to-transparent -z-10 blur-2xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* PRD Slogan Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100/80 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300 text-xs font-black tracking-wide mb-6 shadow-xs">
          <Shield className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <span>{t.hero.badge}</span>
        </div>

        {/* Ana Başlık */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-zinc-900 dark:text-zinc-100 max-w-4xl mx-auto leading-tight">
          {t.hero.title1} <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-800 dark:from-emerald-400 dark:via-teal-400 dark:to-emerald-500">
            {t.hero.titleHighlight}
          </span>
        </h1>

        {/* Açıklama */}
        <p className="mt-5 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed font-medium">
          {t.hero.subtitle}
        </p>

        {/* HAVE → WANT → MATCH → SWAP Süreç Çubuğu */}
        <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 py-2 px-4 rounded-2xl shadow-xs text-xs font-black text-zinc-700 dark:text-zinc-300">
          <span className="text-emerald-700 dark:text-emerald-400">{t.hero.steps.step1}</span>
          <span className="text-zinc-300 dark:text-zinc-600">→</span>
          <span className="text-teal-700 dark:text-teal-400">{t.hero.steps.step2}</span>
          <span className="text-zinc-300 dark:text-zinc-600">→</span>
          <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> {t.hero.steps.step3}
          </span>
          <span className="text-zinc-300 dark:text-zinc-600">→</span>
          <span className="text-emerald-800 dark:text-emerald-300">{t.hero.steps.step4}</span>
        </div>

        {/* Global Interactive Search & Filter Card */}
        <div className="mt-8 max-w-5xl mx-auto bg-white dark:bg-zinc-900 p-3.5 sm:p-5 rounded-3xl shadow-xl border border-zinc-200/80 dark:border-zinc-800 text-left">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            {/* Search Input */}
            <div className="sm:col-span-3 relative">
              <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block px-1 mb-1">
                {t.hero.searchLabel}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-medium"
                />
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
              </div>
            </div>

            {/* Category Dropdown (All 28+ DB Categories) */}
            <div className="sm:col-span-3">
              <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block px-1 mb-1">
                {t.hero.categoryLabel}
              </label>
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-semibold cursor-pointer"
              >
                <option value="all">{isEn ? 'All Categories' : 'Tüm Kategoriler'}</option>
                {categoriesList.map(c => (
                  <option key={c.slug} value={c.slug}>
                    {isEn ? c.nameEn : c.nameTr}
                  </option>
                ))}
              </select>
            </div>

            {/* Country Dropdown (60+ Global Countries + Auto-Detected Default) */}
            <div className="sm:col-span-2">
              <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1 px-1 mb-1">
                <Globe className="w-3 h-3 text-emerald-500" />
                <span>{isEn ? 'Country' : 'Ülke'}</span>
              </label>
              <select
                value={selectedCountry}
                onChange={e => {
                  const nextCountry = e.target.value
                  setSelectedCountry?.(nextCountry)
                  setSelectedCity('all')
                  if (setSelectedDistrict) setSelectedDistrict('all')
                }}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-2.5 py-2.5 text-xs text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-semibold cursor-pointer"
              >
                <option value="all">🌍 {isEn ? 'All Countries' : 'Tüm Ülkeler'}</option>
                {GLOBAL_COUNTRIES.filter(c => c.code !== 'GLOBAL').map(c => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {isEn ? c.nameEn : c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Dynamic City Dropdown (Populated by Selected Country) */}
            <div className="sm:col-span-2">
              <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block px-1 mb-1">
                {t.hero.cityLabel}
              </label>
              {availableCities.length > 0 ? (
                <select
                  value={selectedCity}
                  onChange={e => {
                    setSelectedCity(e.target.value)
                    if (setSelectedDistrict) setSelectedDistrict('all')
                  }}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-2.5 py-2.5 text-xs text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-semibold cursor-pointer"
                >
                  <option value="all">{t.hero.allCities}</option>
                  {availableCities.map(cityName => (
                    <option key={cityName} value={cityName}>{cityName}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={selectedCity === 'all' ? '' : selectedCity}
                  onChange={e => setSelectedCity(e.target.value.trim() ? e.target.value : 'all')}
                  placeholder={t.hero.allCities}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-medium"
                />
              )}
            </div>

            {/* CTA Button */}
            <div className="sm:col-span-2">
              <button
                onClick={onOpenCreateItem}
                className="w-full bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-black py-2.5 px-3 rounded-xl shadow-md shadow-emerald-600/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span className="truncate">{t.hero.startSwapButton}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Metrics Ticker */}
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto pt-4 border-t border-zinc-200/60 dark:border-zinc-800">
          <div>
            <span className="text-2xl font-black text-emerald-700 dark:text-emerald-400">{t.hero.ticker.zeroCash}</span>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold">{t.hero.ticker.zeroCashSub}</p>
          </div>
          <div>
            <span className="text-2xl font-black text-zinc-900 dark:text-zinc-100">{t.hero.ticker.matchRate}</span>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold">{t.hero.ticker.matchRateSub}</p>
          </div>
          <div>
            <span className="text-2xl font-black text-zinc-900 dark:text-zinc-100">{t.hero.ticker.trust}</span>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold">{t.hero.ticker.trustSub}</p>
          </div>
          <div>
            <span className="text-2xl font-black text-zinc-900 dark:text-zinc-100">{t.hero.ticker.global}</span>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold">{t.hero.ticker.globalSub}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
