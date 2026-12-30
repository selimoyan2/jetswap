import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { getJetTrustForUser } from '@/lib/jettrust'
import { COOKIE_NAME, DEFAULT_LOCALE, isValidLocale, SupportedLanguage } from '@/i18n/config'
import { getConditionLabel } from '@/i18n/helpers'
import {
  ShieldCheck, MapPin, Calendar, Star, ArrowLeftRight, Package, Leaf, MessageSquare, Award
} from 'lucide-react'
import { Metadata } from 'next'

interface PublicUserPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata(props: PublicUserPageProps): Promise<Metadata> {
  const { id } = await props.params
  const user = await prisma.user.findUnique({
    where: { id },
    select: { name: true, city: true },
  })
  if (!user) return { title: 'Kullanıcı Bulunamadı | JetSwap' }
  return {
    title: `${user.name} (${user.city}) | JetSwap`,
    description: `${user.name} adlı JetSwap kullanıcısının aktif takas ilanları, JetTrust puanı ve takas değerlendirmeleri.`,
  }
}

export default async function PublicUserProfilePage(props: PublicUserPageProps) {
  const { id } = await props.params
  const cookieStore = await cookies()
  const rawLocale = cookieStore.get(COOKIE_NAME)?.value
  const lang: SupportedLanguage = rawLocale && isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE
  const isEn = lang === 'en'

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      avatar: true,
      bio: true,
      city: true,
      country: true,
      rating: true,
      reviewCount: true,
      createdAt: true,
      items: {
        where: { status: 'AVAILABLE' },
        include: { category: true },
        orderBy: { createdAt: 'desc' },
        take: 24,
      },
      receivedReviews: {
        include: {
          author: {
            select: { id: true, name: true, avatar: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
    },
  })

  if (!user) notFound()

  let trustScore = 50
  let completedTrades = 0
  try {
    const trust = await getJetTrustForUser(user.id)
    if (trust) {
      trustScore = trust.score
      completedTrades = trust.signals.completedTrades
    }
  } catch {}

  const co2SavedKg = Math.round(completedTrades * 14.5)
  const joinedDate = new Date(user.createdAt).toLocaleDateString(isEn ? 'en-US' : 'tr-TR', {
    year: 'numeric',
    month: 'long',
  })

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Hero Card */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="relative w-20 h-20 rounded-3xl overflow-hidden border-2 border-emerald-500 bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center shrink-0">
              {user.avatar ? (
                <Image
                  src={user.avatar}
                  alt={user.name}
                  fill
                  unoptimized={user.avatar.startsWith('data:')}
                  className="object-cover"
                />
              ) : (
                <span className="text-2xl font-black text-emerald-700 dark:text-emerald-300">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center flex-wrap gap-2">
                <h1 className="text-2xl font-black text-zinc-900 dark:text-zinc-100">{user.name}</h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-black">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  {trustScore}/100 JetTrust
                </span>
              </div>
              <div className="flex items-center flex-wrap gap-3 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  {user.city}, {user.country}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  {isEn ? `Joined ${joinedDate}` : `Katılım: ${joinedDate}`}
                </span>
              </div>
              {user.bio && (
                <p className="text-xs text-zinc-600 dark:text-zinc-300 max-w-xl leading-relaxed pt-1">
                  {user.bio}
                </p>
              )}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
              <ArrowLeftRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mx-auto mb-1" />
              <p className="text-lg font-black text-zinc-900 dark:text-zinc-100">{completedTrades}</p>
              <p className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                {isEn ? 'Swaps' : 'Takas'}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center">
              <Star className="w-4 h-4 text-amber-500 mx-auto mb-1" />
              <p className="text-lg font-black text-zinc-900 dark:text-zinc-100">
                {user.reviewCount > 0 ? user.rating.toFixed(1) : '—'}
              </p>
              <p className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                {user.reviewCount} {isEn ? 'Reviews' : 'Yorum'}
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 text-center">
              <Leaf className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mx-auto mb-1" />
              <p className="text-lg font-black text-emerald-800 dark:text-emerald-300">{co2SavedKg} kg</p>
              <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                {isEn ? 'CO₂ Saved' : 'CO₂ Tasarrufu'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Active Listings */}
      <section className="space-y-4">
        <h2 className="text-lg font-black text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <Package className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <span>
            {isEn ? `Active Swap Listings (${user.items.length})` : `Aktif Takas İlanları (${user.items.length})`}
          </span>
        </h2>

        {user.items.length === 0 ? (
          <div className="p-10 rounded-3xl bg-white dark:bg-zinc-900 border border-dashed border-zinc-300 dark:border-zinc-700 text-center text-xs text-zinc-500 dark:text-zinc-400">
            {isEn ? 'This member has no active listings right now.' : 'Bu üyenin şu anda aktif takas ilanı bulunmuyor.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {user.items.map(item => {
              const cover = item.images && item.images.length > 0 ? item.images[0] : ''
              return (
                <Link
                  key={item.id}
                  href={`/items/${item.id}`}
                  className="group bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs hover:shadow-lg hover:border-emerald-500/40 transition-all flex flex-col"
                >
                  <div className="relative h-44 w-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                    {cover ? (
                      <Image
                        src={cover}
                        alt={item.title}
                        fill
                        unoptimized={cover.startsWith('data:')}
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <Package className="w-10 h-10 text-zinc-400 dark:text-zinc-600" />
                    )}
                    <span className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-black/75 text-white">
                      {getConditionLabel(item.condition, lang)}
                    </span>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                      {isEn ? item.category.nameEn : item.category.nameTr}
                    </span>
                    <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100 line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                      {item.targetDescription}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      {/* Received Reviews */}
      <section className="space-y-4">
        <h2 className="text-lg font-black text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          <span>
            {isEn ? `Swap Reviews (${user.receivedReviews.length})` : `Takas Değerlendirmeleri (${user.receivedReviews.length})`}
          </span>
        </h2>

        {user.receivedReviews.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500 dark:text-zinc-400 flex flex-col items-center gap-2">
            <MessageSquare className="w-6 h-6 text-zinc-400" />
            <span>{isEn ? 'No reviews yet.' : 'Henüz değerlendirme yapılmamış.'}</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {user.receivedReviews.map(rev => (
              <div
                key={rev.id}
                className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <Link
                    href={`/users/${rev.author.id}`}
                    className="text-xs font-bold text-zinc-900 dark:text-zinc-100 hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    {rev.author.name}
                  </Link>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-300 dark:text-zinc-700'}`} />
                    ))}
                  </div>
                </div>
                {rev.comment && (
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">{rev.comment}</p>
                )}
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                  {new Date(rev.createdAt).toLocaleDateString(isEn ? 'en-US' : 'tr-TR')}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
