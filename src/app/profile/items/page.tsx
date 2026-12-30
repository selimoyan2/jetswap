'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { 
  Plus, Package, ExternalLink, Archive, RefreshCw, Loader2, Tag, Pencil, Trash2, Sparkles 
} from 'lucide-react'
import { useLanguage } from '@/i18n'
import { getConditionLabel } from '@/i18n/helpers'

type PortfolioTab = 'AVAILABLE' | 'PENDING_TRADE' | 'TRADED' | 'ARCHIVED'

interface ProfileItem {
  id: string
  title: string
  description?: string
  status: string
  condition: string
  images?: string[]
  targetDescription?: string
  category?: {
    id: string
    nameTr: string
    nameEn?: string
  } | null
}

export default function ProfileItemsPage() {
  const { language } = useLanguage()
  const [activeTab, setActiveTab] = useState<PortfolioTab>('AVAILABLE')
  const [items, setItems] = useState<ProfileItem[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetch('/api/items/mine')
      .then(res => {
        if (res.status === 401) {
          if (active) setError(language === 'en' ? 'Please sign in to view your portfolio.' : 'Bu sayfayı görüntülemek için lütfen giriş yapınız.')
          return null
        }
        return res.json()
      })
      .then(data => {
        if (active && data && data.success && Array.isArray(data.data)) {
          setItems(data.data)
        }
        if (active) setLoading(false)
      })
      .catch(() => {
        if (active) {
          setError(language === 'en' ? 'Failed to load listings.' : 'İlanlar yüklenirken bir hata oluştu.')
          setLoading(false)
        }
      })

    return () => { active = false }
  }, [language])

  const handleArchive = async (itemId: string) => {
    setActionLoading(itemId)
    try {
      const res = await fetch(`/api/items/${itemId}/archive`, { method: 'PATCH' })
      const data = await res.json()
      if (res.ok && data.success) {
        setItems(prev => prev.map(i => i.id === itemId ? { ...i, status: 'ARCHIVED' } : i))
      }
    } finally {
      setActionLoading(null)
    }
  }

  const handleReactivate = async (itemId: string) => {
    setActionLoading(itemId)
    try {
      const res = await fetch(`/api/items/${itemId}/reactivate`, { method: 'PATCH' })
      const data = await res.json()
      if (res.ok && data.success) {
        setItems(prev => prev.map(i => i.id === itemId ? { ...i, status: 'AVAILABLE' } : i))
      }
    } finally {
      setActionLoading(null)
    }
  }

  const handleDelete = async (itemId: string) => {
    const ok = window.confirm(
      language === 'en'
        ? 'Permanently delete this listing?'
        : 'Bu ilanı kalıcı olarak silmek istediğinizden emin misiniz?'
    )
    if (!ok) return
    setActionLoading(itemId)
    try {
      const res = await fetch(`/api/items/${itemId}`, { method: 'DELETE' })
      const data = await res.json()
      if (res.ok && data.success) {
        setItems(prev => prev.filter(i => i.id !== itemId))
      }
    } finally {
      setActionLoading(null)
    }
  }

  const filteredItems = items.filter(item => {
    const status = item.status === 'ACTIVE' ? 'AVAILABLE' : item.status
    return status === activeTab
  })

  const tabCounts = {
    AVAILABLE: items.filter(i => i.status === 'AVAILABLE' || i.status === 'ACTIVE').length,
    PENDING_TRADE: items.filter(i => i.status === 'PENDING_TRADE').length,
    TRADED: items.filter(i => i.status === 'TRADED').length,
    ARCHIVED: items.filter(i => i.status === 'ARCHIVED').length,
  }

  const tabs: { key: PortfolioTab; label: string }[] = [
    { key: 'AVAILABLE', label: language === 'en' ? 'Active' : 'Aktif İlanlar' },
    { key: 'PENDING_TRADE', label: language === 'en' ? 'In Trade' : 'Takas Aşamasında' },
    { key: 'TRADED', label: language === 'en' ? 'Completed' : 'Takaslandı' },
    { key: 'ARCHIVED', label: language === 'en' ? 'Archived' : 'Arşivlenenler' },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Package className="w-5 h-5" />
            </div>
            {language === 'en' ? 'My Swap Portfolio' : 'Takas Portföyüm'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            {language === 'en'
              ? 'Manage, edit, archive or publish new swap listings.'
              : 'İlanlarınızı düzenleyin, arşivleyin veya yeni takas eşyası ekleyin.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/jetmatch"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-bold hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>JetMatch</span>
          </Link>
          <Link
            href="/items/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'en' ? 'New Listing' : 'Yeni İlan Ekle'}</span>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-zinc-200 dark:border-zinc-800">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-xs font-bold rounded-t-xl border-b-2 whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === tab.key
                ? 'border-emerald-600 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30'
                : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <span>{tab.label}</span>
            <span className="px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[10px] font-black">
              {tabCounts[tab.key]}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center gap-3 text-zinc-500 dark:text-zinc-400">
          <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
          <p className="text-xs font-semibold">{language === 'en' ? 'Loading portfolio...' : 'Portföy yükleniyor...'}</p>
        </div>
      ) : error ? (
        <div className="p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-center space-y-3">
          <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">{error}</p>
          <Link href="/login?callbackUrl=/profile/items" className="inline-block px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">
            {language === 'en' ? 'Sign In' : 'Giriş Yap'}
          </Link>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white dark:bg-zinc-900 border border-dashed border-zinc-300 dark:border-zinc-700 text-center space-y-3">
          <Package className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto" />
          <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">
            {language === 'en' ? 'No listings in this tab yet.' : 'Bu sekmede henüz ilanınız bulunmuyor.'}
          </p>
          {activeTab === 'AVAILABLE' && (
            <Link
              href="/items/new"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'en' ? 'Publish Your First Listing' : 'İlk İlanını Yayınla'}</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map(item => {
            const cover = item.images && item.images.length > 0 ? item.images[0] : ''
            return (
              <div
                key={item.id}
                className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative h-44 w-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                  {cover ? (
                    <Image
                      src={cover}
                      alt={item.title}
                      fill
                      unoptimized={cover.startsWith('data:')}
                      className="object-cover"
                    />
                  ) : (
                    <Package className="w-10 h-10 text-zinc-400 dark:text-zinc-600" />
                  )}
                  <span className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-black/75 text-white">
                    {getConditionLabel(item.condition, language)}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    {item.category && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                        <Tag className="w-3 h-3" />
                        {language === 'en' ? (item.category.nameEn || item.category.nameTr) : item.category.nameTr}
                      </span>
                    )}
                    <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100 line-clamp-1">{item.title}</h3>
                    {item.targetDescription && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1">{item.targetDescription}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                    <Link
                      href={`/items/${item.id}`}
                      className="flex-1 py-2 px-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{language === 'en' ? 'View' : 'Gör'}</span>
                    </Link>

                    <Link
                      href={`/items/${item.id}/edit`}
                      className="flex-1 py-2 px-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>{language === 'en' ? 'Edit' : 'Düzenle'}</span>
                    </Link>

                    {(item.status === 'AVAILABLE' || item.status === 'ACTIVE') && (
                      <button
                        onClick={() => handleArchive(item.id)}
                        disabled={actionLoading === item.id}
                        title={language === 'en' ? 'Archive' : 'Arşivle'}
                        className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-amber-100 dark:hover:bg-amber-950/50 text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-400 cursor-pointer disabled:opacity-50"
                      >
                        {actionLoading === item.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Archive className="w-3.5 h-3.5" />}
                      </button>
                    )}

                    {item.status === 'ARCHIVED' && (
                      <button
                        onClick={() => handleReactivate(item.id)}
                        disabled={actionLoading === item.id}
                        title={language === 'en' ? 'Reactivate' : 'Yeniden Yayınla'}
                        className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 hover:bg-emerald-200 text-emerald-700 dark:text-emerald-400 cursor-pointer disabled:opacity-50"
                      >
                        {actionLoading === item.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                      </button>
                    )}

                    {item.status !== 'PENDING_TRADE' && (
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={actionLoading === item.id}
                        title={language === 'en' ? 'Delete' : 'Sil'}
                        className="p-2 rounded-xl bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
