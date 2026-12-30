'use client'

import React, { useState, useEffect } from 'react'
import { X, ShieldCheck, CheckCircle2, Smartphone, Mail, Award, Star, ArrowLeftRight, Loader2 } from 'lucide-react'
import { User } from '@/types'
import { useLanguage } from '@/i18n'

interface TrustVerificationModalProps {
  isOpen: boolean
  onClose: () => void
  currentUser?: User | null
}

interface JetTrustBreakdown {
  score: number
  tier: string
  signals: {
    completedTrades: number
    reviewAverage: number | null
    reviewCount: number
    accountAgeDays: number
  }
  explanation?: string[]
}

export const TrustVerificationModal: React.FC<TrustVerificationModalProps> = ({ isOpen, onClose, currentUser }) => {
  const { t, language } = useLanguage()
  const [trustData, setTrustData] = useState<JetTrustBreakdown | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isOpen || !currentUser?.id) return
    let mounted = true
    setLoading(true)
    fetch(`/api/users/${currentUser.id}/jettrust`)
      .then(res => res.json())
      .then(data => {
        if (mounted && data?.success && data.data) {
          setTrustData(data.data)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => { mounted = false }
  }, [isOpen, currentUser?.id])

  if (!isOpen || !currentUser) return null

  const score = trustData?.score ?? currentUser.jetTrust ?? 50
  const completedTrades = trustData?.signals?.completedTrades ?? currentUser.completedSwaps ?? 0
  const reviewCount = trustData?.signals?.reviewCount ?? currentUser.reviewCount ?? 0
  const hasPhone = Boolean(currentUser.phone)
  const tierLabel = score >= 80
    ? (language === 'en' ? 'Trusted Swapper' : 'Güvenilir Takasçı')
    : score >= 60
      ? (language === 'en' ? 'Verified Member' : 'Doğrulanmış Üye')
      : (language === 'en' ? 'New Member' : 'Yeni Üye')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-zinc-200 dark:border-zinc-800">
        {/* Header */}
        <div className="sticky top-0 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-zinc-900 dark:text-zinc-100">{t.trustCenter.title}</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                {t.trustCenter.subtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Real Trust Score Banner */}
          <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white rounded-2xl p-5 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 block">
                {t.trustCenter.currentScore}
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                {loading ? (
                  <Loader2 className="w-6 h-6 animate-spin text-emerald-300" />
                ) : (
                  <>
                    <span className="text-3xl font-black">{score}</span>
                    <span className="text-xs text-emerald-200">/ 100</span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-emerald-100 mt-1">{tierLabel}</p>
            </div>
            <div className="px-3 py-2 rounded-2xl bg-emerald-800/80 border border-emerald-400/40 flex flex-col items-center justify-center text-center">
              <Award className="w-6 h-6 text-amber-400" />
              <span className="text-[10px] font-black uppercase tracking-wider text-white mt-0.5">
                {completedTrades} {language === 'en' ? 'Swaps' : 'Takas'}
              </span>
            </div>
          </div>

          {/* Real Signals */}
          <div className="space-y-3">
            {/* Email */}
            <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/30 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-zinc-900 dark:text-zinc-100">{t.trustCenter.level1Title}</h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{currentUser.email}</p>
                </div>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
            </div>

            {/* Phone */}
            <div className={`p-4 rounded-2xl border flex items-start justify-between gap-3 ${
              hasPhone
                ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/30'
                : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50'
            }`}>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-zinc-900 dark:text-zinc-100">{t.trustCenter.level2Title}</h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {hasPhone
                      ? currentUser.phone
                      : (language === 'en'
                          ? 'Add your phone number in Edit Profile to boost your JetTrust score.'
                          : 'JetTrust puanınızı artırmak için Profili Düzenle bölümünden telefonunuzu ekleyin.')}
                  </p>
                </div>
              </div>
              {hasPhone && <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />}
            </div>

            {/* Completed Trades & Reviews */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-1">
                  <ArrowLeftRight className="w-4 h-4" />
                  <span className="text-xs font-bold">{language === 'en' ? 'Completed Swaps' : 'Tamamlanan Takas'}</span>
                </div>
                <p className="text-2xl font-black text-zinc-900 dark:text-zinc-100">{completedTrades}</p>
              </div>
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50">
                <div className="flex items-center gap-2 text-amber-500 mb-1">
                  <Star className="w-4 h-4" />
                  <span className="text-xs font-bold">{language === 'en' ? 'Reviews' : 'Değerlendirmeler'}</span>
                </div>
                <p className="text-2xl font-black text-zinc-900 dark:text-zinc-100">
                  {reviewCount > 0 ? `${currentUser.rating.toFixed(1)} (${reviewCount})` : '0'}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={onClose}
              className="bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-bold px-6 py-2.5 rounded-xl transition-all cursor-pointer"
            >
              {t.common.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
