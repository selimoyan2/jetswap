'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Plus, Shield } from 'lucide-react'
import { useAuth } from '@/context/auth-context'
import { useLanguage } from '@/i18n'
import { CreateListingModal } from '@/components/create-listing-modal'

export default function NewItemPage() {
  const router = useRouter()
  const { user, isLoading } = useAuth()
  const { language } = useLanguage()

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-zinc-500 dark:text-zinc-400">
        {language === 'en' ? 'Loading...' : 'Yükleniyor...'}
      </div>
    )
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <Plus className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-black text-zinc-900 dark:text-zinc-100">
          {language === 'en' ? 'Sign in to publish a swap listing' : 'Takas ilanı vermek için giriş yapın'}
        </h1>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          {language === 'en'
            ? 'Join JetSwap for free and start trading items without spending cash.'
            : 'Ücretsiz üye olun, nakit harcamadan eşyalarınızı güvenle takaslamaya başlayın.'}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/login?callbackUrl=/items/new"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
          >
            {language === 'en' ? 'Sign In' : 'Giriş Yap'}
          </Link>
          <Link
            href="/register"
            className="px-5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold"
          >
            {language === 'en' ? 'Create Account' : 'Kayıt Ol'}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/profile/items"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{language === 'en' ? 'Back to My Portfolio' : 'Portföyüme Dön'}</span>
        </Link>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
          <Shield className="w-3.5 h-3.5" />
          {language === 'en' ? '100% Zero Cash' : '%100 Sıfır Nakit'}
        </span>
      </div>

      <CreateListingModal
        isOpen={true}
        onClose={() => router.push('/profile/items')}
        onItemCreated={(created) => {
          if (created?.id) {
            router.push(`/items/${created.id}`)
          } else {
            router.push('/profile/items')
          }
        }}
        onOpenForbiddenPolicy={() => router.push('/blog')}
      />
    </div>
  )
}
