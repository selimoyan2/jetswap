'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, Trash2, Loader2, AlertCircle, AlertTriangle, Plus, CheckCircle2 } from 'lucide-react'
import { useAuth } from '@/context/auth-context'
import { useLanguage } from '@/i18n'
import { getConditionLabel, getTradeMethodLabel } from '@/i18n/helpers'
import { ImageUploader } from '@/components/image-uploader'
import { detectCashKeywords } from '@/lib/cashFilter'
import { COUNTRIES, getCitiesForCountry } from '@/data/locations'
import { ItemCondition, TradeMethod } from '@/types'

interface CategoryOption {
  id: string
  slug: string
  nameTr: string
  nameEn: string
}

interface WantDraft {
  categoryId: string
  brand: string
  model: string
  minimumCondition: ItemCondition | ''
  isFlexible: boolean
  note: string
}

export default function EditItemPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const { language } = useLanguage()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [categories, setCategories] = useState<CategoryOption[]>([])

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [condition, setCondition] = useState<ItemCondition>('GOOD')
  const [tradeMethod, setTradeMethod] = useState<TradeMethod>('BOTH')
  const [country, setCountry] = useState('TR')
  const [city, setCity] = useState('İstanbul')
  const [images, setImages] = useState<string[]>([])
  const [targetDescription, setTargetDescription] = useState('')
  const [wants, setWants] = useState<WantDraft[]>([])

  useEffect(() => {
    let mounted = true
    Promise.all([
      fetch('/api/categories').then(r => r.json()).catch(() => null),
      fetch(`/api/items/${params.id}`).then(r => r.json()).catch(() => null),
    ]).then(([catRes, itemRes]) => {
      if (!mounted) return
      if (catRes?.success && Array.isArray(catRes.data)) {
        setCategories(catRes.data)
      }
      if (!itemRes?.success || !itemRes.data) {
        setError(language === 'en' ? 'Listing not found.' : 'İlan bulunamadı.')
        setLoading(false)
        return
      }
      const item = itemRes.data
      if (user && item.userId !== user.id) {
        setError(language === 'en' ? 'You are not authorized to edit this listing.' : 'Bu ilanı düzenleme yetkiniz yok.')
        setLoading(false)
        return
      }
      setTitle(item.title || '')
      setDescription(item.description || '')
      setCategoryId(item.category?.slug || item.categoryId || '')
      setCondition((item.condition as ItemCondition) || 'GOOD')
      setTradeMethod((item.tradeMethod as TradeMethod) || 'BOTH')
      setCountry(item.country || 'TR')
      setCity(item.city || 'İstanbul')
      setImages(Array.isArray(item.images) ? item.images : [])
      setTargetDescription(item.targetDescription || '')
      if (Array.isArray(item.wants) && item.wants.length > 0) {
        setWants(
          item.wants.map((w: any) => ({
            categoryId: w.category?.slug || w.categoryId || '',
            brand: w.brand || '',
            model: w.model || '',
            minimumCondition: w.minimumCondition || '',
            isFlexible: Boolean(w.isFlexible),
            note: w.note || '',
          }))
        )
      } else {
        setWants([{ categoryId: '', brand: '', model: '', minimumCondition: '', isFlexible: true, note: '' }])
      }
      setLoading(false)
    })
    return () => { mounted = false }
  }, [params.id, user, language])

  const cashCheck = useMemo(() => {
    const wantsText = wants.map(w => `${w.brand} ${w.model} ${w.note}`).join(' ')
    return detectCashKeywords(`${title} ${description} ${targetDescription} ${wantsText}`)
  }, [title, description, targetDescription, wants])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (cashCheck.hasCashViolation) return
    setError('')
    setSaving(true)

    try {
      const res = await fetch(`/api/items/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          categoryId: categoryId || undefined,
          condition,
          tradeMethod,
          country,
          city: city.trim(),
          images,
          targetDescription: targetDescription.trim(),
          wants: wants
            .filter(w => w.categoryId || w.brand || w.model || w.note || w.isFlexible)
            .map((w, idx) => ({
              categoryId: w.categoryId || undefined,
              brand: w.brand.trim() || undefined,
              model: w.model.trim() || undefined,
              minimumCondition: w.minimumCondition || undefined,
              isFlexible: w.isFlexible,
              note: w.note.trim() || undefined,
              priority: idx,
            })),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setError(data?.error?.message || (language === 'en' ? 'Update failed.' : 'Güncelleme başarısız oldu.'))
        setSaving(false)
        return
      }
      setSuccess(true)
      setTimeout(() => {
        router.push(`/items/${params.id}`)
        router.refresh()
      }, 900)
    } catch {
      setError(language === 'en' ? 'Connection error.' : 'Sunucu bağlantı hatası.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    const confirmed = window.confirm(
      language === 'en'
        ? 'Are you sure you want to permanently delete this listing?'
        : 'Bu ilanı kalıcı olarak silmek istediğinizden emin misiniz?'
    )
    if (!confirmed) return
    setDeleting(true)
    setError('')
    try {
      const res = await fetch(`/api/items/${params.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setError(data?.error?.message || (language === 'en' ? 'Delete failed.' : 'Silme işlemi başarısız oldu.'))
        setDeleting(false)
        return
      }
      router.push('/profile/items')
      router.refresh()
    } catch {
      setError(language === 'en' ? 'Connection error.' : 'Bağlantı hatası.')
      setDeleting(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 flex flex-col items-center gap-3 text-zinc-500 dark:text-zinc-400">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
        <p className="text-xs font-semibold">{language === 'en' ? 'Loading listing...' : 'İlan yükleniyor...'}</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
          {language === 'en' ? 'Please sign in to edit your listing.' : 'İlanı düzenlemek için giriş yapın.'}
        </p>
        <Link href={`/login?callbackUrl=/items/${params.id}/edit`} className="inline-block px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold">
          {language === 'en' ? 'Sign In' : 'Giriş Yap'}
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/profile/items"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{language === 'en' ? 'Back to My Portfolio' : 'Portföyüme Dön'}</span>
        </Link>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60 hover:bg-red-100 dark:hover:bg-red-900/50 text-xs font-bold cursor-pointer disabled:opacity-50"
        >
          {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
          <span>{language === 'en' ? 'Delete Listing' : 'İlanı Sil'}</span>
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-xl font-black text-zinc-900 dark:text-zinc-100">
            {language === 'en' ? 'Edit Swap Listing' : 'Takas İlanını Düzenle'}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {language === 'en' ? 'Update photos, details, or your swap preferences.' : 'Fotoğrafları, açıklamayı veya takas tercihlerinizi güncelleyin.'}
          </p>
        </div>

        {success && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{language === 'en' ? 'Listing updated! Redirecting...' : 'İlan güncellendi! Yönlendiriliyorsunuz...'}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {cashCheck.hasCashViolation && (
          <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-300 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{cashCheck.warningMessage}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          <ImageUploader images={images} onChange={setImages} maxImages={6} />

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 block mb-1.5">
              {language === 'en' ? 'Title' : 'Başlık'} *
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={120}
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 block mb-1.5">
                {language === 'en' ? 'Category' : 'Kategori'}
              </label>
              <select
                value={categoryId}
                onChange={e => setCategoryId(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 cursor-pointer"
              >
                {categories.map(c => (
                  <option key={c.slug} value={c.slug}>{language === 'en' ? c.nameEn : c.nameTr}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 block mb-1.5">
                {language === 'en' ? 'Condition' : 'Kondisyon'}
              </label>
              <select
                value={condition}
                onChange={e => setCondition(e.target.value as ItemCondition)}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 cursor-pointer"
              >
                {(['BRAND_NEW', 'LIKE_NEW', 'GOOD', 'FAIR'] as ItemCondition[]).map(c => (
                  <option key={c} value={c}>{getConditionLabel(c, language)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 block mb-1.5">
                {language === 'en' ? 'Trade Method' : 'Teslim Yöntemi'}
              </label>
              <select
                value={tradeMethod}
                onChange={e => setTradeMethod(e.target.value as TradeMethod)}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 cursor-pointer"
              >
                {(['BOTH', 'HAND_TO_HAND', 'CARGO_ONLY'] as TradeMethod[]).map(m => (
                  <option key={m} value={m}>{getTradeMethodLabel(m, language)}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 block mb-1.5">
                {language === 'en' ? 'Country' : 'Ülke'}
              </label>
              <select
                value={country}
                onChange={e => {
                  const val = e.target.value
                  setCountry(val)
                  const nextCities = getCitiesForCountry(val)
                  setCity(nextCities[0] || '')
                }}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 cursor-pointer"
              >
                {COUNTRIES.map(c => (
                  <option key={c.code} value={c.code}>{c.flag} {language === 'en' ? c.nameEn : c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 block mb-1.5">
                {language === 'en' ? 'City' : 'Şehir'}
              </label>
              {getCitiesForCountry(country).length > 0 ? (
                <select
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 cursor-pointer"
                >
                  {getCitiesForCountry(country).map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-zinc-100"
                />
              )}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 block mb-1.5">
              {language === 'en' ? 'Description' : 'Açıklama'} *
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          {/* Structured Wants */}
          <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-900 dark:text-emerald-300">
                {language === 'en' ? 'What I Want in Return' : 'Karşılığında Ne İstiyorum?'}
              </h3>
              {wants.length < 5 && (
                <button
                  type="button"
                  onClick={() => setWants(prev => [...prev, { categoryId: '', brand: '', model: '', minimumCondition: '', isFlexible: false, note: '' }])}
                  className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{language === 'en' ? 'Add preference' : 'Tercih ekle'}</span>
                </button>
              )}
            </div>

            {wants.map((w, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-emerald-200/70 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <select
                  value={w.categoryId}
                  onChange={e => setWants(prev => prev.map((x, i) => i === idx ? { ...x, categoryId: e.target.value } : x))}
                  className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-800 dark:text-zinc-200"
                >
                  <option value="">{language === 'en' ? 'Any category' : 'Herhangi kategori'}</option>
                  {categories.map(c => (
                    <option key={c.slug} value={c.slug}>{language === 'en' ? c.nameEn : c.nameTr}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={w.brand}
                  onChange={e => setWants(prev => prev.map((x, i) => i === idx ? { ...x, brand: e.target.value } : x))}
                  placeholder={language === 'en' ? 'Brand (optional)' : 'Marka (opsiyonel)'}
                  className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-800 dark:text-zinc-200"
                />
                <input
                  type="text"
                  value={w.model}
                  onChange={e => setWants(prev => prev.map((x, i) => i === idx ? { ...x, model: e.target.value } : x))}
                  placeholder={language === 'en' ? 'Model (optional)' : 'Model (opsiyonel)'}
                  className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-800 dark:text-zinc-200"
                />
              </div>
            ))}

            <textarea
              rows={2}
              value={targetDescription}
              onChange={e => setTargetDescription(e.target.value)}
              placeholder={language === 'en' ? 'General swap preferences note...' : 'Genel takas tercihi notu...'}
              className="w-full bg-white dark:bg-zinc-950 border border-emerald-200 dark:border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-800 dark:text-zinc-200"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href={`/items/${params.id}`}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              {language === 'en' ? 'Cancel' : 'İptal'}
            </Link>
            <button
              type="submit"
              disabled={saving || cashCheck.hasCashViolation}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-md cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{language === 'en' ? 'Save Changes' : 'Değişiklikleri Kaydet'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
