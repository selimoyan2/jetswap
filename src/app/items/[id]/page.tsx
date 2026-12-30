import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { getJetTrustForUser } from '@/lib/jettrust'
import { COOKIE_NAME, DEFAULT_LOCALE, isValidLocale, SupportedLanguage } from '@/i18n/config'
import { getConditionLabel, getTradeMethodLabel } from '@/i18n/helpers'
import {
  ArrowLeftRight, Star, MapPin, Eye, Calendar, Tag, ShieldCheck, AlertCircle, Sparkles, Package, Pencil, ExternalLink
} from 'lucide-react'
import { getAuthUser } from '@/lib/require-user'
import { Metadata } from 'next'
import { ItemDetailOfferButton } from '@/components/offers/item-detail-offer-button'
import { ItemDetailFavoriteButton } from '@/components/item-detail-favorite-button'
import { isItemFavorited } from '@/lib/favorites'

interface ItemDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata(props: ItemDetailPageProps): Promise<Metadata> {
  const { id } = await props.params
  const item = await prisma.item.findUnique({
    where: { id },
    select: { title: true, description: true, images: true }
  })

  if (!item) {
    return {
      title: 'İlan Bulunamadı | JetSwap',
      description: 'Aradığınız takas ilanı bulunamadı.'
    }
  }

  return {
    title: `${item.title} | JetSwap Sıfır Nakit Takas`,
    description: item.description.slice(0, 160),
    openGraph: {
      title: `${item.title} | JetSwap`,
      description: item.description.slice(0, 160),
      images: item.images.length > 0 && !item.images[0].startsWith('data:') ? [item.images[0]] : undefined
    }
  }
}

export default async function ItemDetailPage(props: ItemDetailPageProps) {
  const { id } = await props.params
  const cookieStore = await cookies()
  const rawLocale = cookieStore.get(COOKIE_NAME)?.value
  const lang: SupportedLanguage = rawLocale && isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE
  const isEn = lang === 'en'

  const currentUser = await getAuthUser()
  const isFav = currentUser ? await isItemFavorited(currentUser.id, id) : false

  const item = await prisma.item.findUnique({
    where: { id },
    include: {
      category: true,
      wants: {
        include: { category: true },
        orderBy: { priority: 'asc' },
      },
      user: {
        select: {
          id: true,
          name: true,
          avatar: true,
          rating: true,
          reviewCount: true,
          city: true,
          country: true,
          createdAt: true,
        }
      }
    }
  })

  if (!item) notFound()

  prisma.item.update({
    where: { id },
    data: { viewCount: { increment: 1 } }
  }).catch(() => {})

  let ownerTrustScore = 50
  let ownerCompletedTrades = 0
  try {
    const trust = await getJetTrustForUser(item.user.id)
    if (trust) {
      ownerTrustScore = trust.score
      ownerCompletedTrades = trust.signals.completedTrades
    }
  } catch {}

  const images = item.images && item.images.length > 0 ? item.images : []
  const isOwner = currentUser?.id === item.userId

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {item.status !== 'AVAILABLE' && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <strong className="font-bold">
              {isEn ? 'This listing is currently not open for public swap.' : 'Bu ilan şu anda genel takasa açık değildir.'}
            </strong>
            <p className="mt-0.5 text-amber-800 dark:text-amber-400">
              {isEn ? 'Status: ' : 'Durum: '}
              {item.status === 'ARCHIVED'
                ? (isEn ? 'Archived / Inactive' : 'Arşivlendi / Pasif')
                : item.status === 'TRADED'
                  ? (isEn ? 'Successfully Swapped' : 'Takas Başarıyla Tamamlandı')
                  : (isEn ? 'In Active Trade' : 'Takas Aşamasında')}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Images & What Owner Wants */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Image Gallery */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <div className="relative aspect-4/3 w-full rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-800 flex items-center justify-center">
              {images.length > 0 ? (
                <Image
                  src={images[0]}
                  alt={item.title}
                  fill
                  priority
                  unoptimized={images[0].startsWith('data:')}
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 600px"
                />
              ) : (
                <div className="flex flex-col items-center text-zinc-400 dark:text-zinc-600">
                  <Package className="w-16 h-16 stroke-[1.25] mb-2" />
                  <span className="text-xs font-bold">{isEn ? 'No Image Uploaded' : 'Görsel Yüklenmemiş'}</span>
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2.5 mt-3">
                {images.slice(1).map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                    <Image
                      src={img}
                      alt={`${item.title} - ${idx + 2}`}
                      fill
                      unoptimized={img.startsWith('data:')}
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* WHAT OWNER WANTS */}
          <div className="bg-emerald-50/80 dark:bg-emerald-950/30 border-2 border-emerald-300/80 dark:border-emerald-800/70 rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                <ArrowLeftRight className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-emerald-950 dark:text-emerald-200">
                  {isEn ? 'What Does the Owner Want in Return?' : 'İlan Sahibi Bu Eşyaya Karşılık Ne İstiyor?'}
                </h3>
                <p className="text-xs text-emerald-800 dark:text-emerald-400 font-medium">
                  {isEn ? 'Zero Cash Rule: No money offers — swap items only.' : 'Sıfır Nakit Kuralı: Para teklif edilmez, karşılık olarak eşya takaslanır.'}
                </p>
              </div>
            </div>

            {item.wants && item.wants.length > 0 ? (
              <div className="space-y-2.5">
                {item.wants.map((want, idx) => (
                  <div
                    key={want.id}
                    className="bg-white/95 dark:bg-zinc-900 rounded-2xl p-4 border border-emerald-200 dark:border-emerald-900/60 shadow-2xs space-y-2"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center justify-center text-[10px] font-extrabold">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-black text-emerald-950 dark:text-zinc-100">
                          {idx === 0
                            ? (isEn ? '1st Choice (Priority): ' : '1. Tercih (Öncelikli): ')
                            : (isEn ? `Choice #${idx + 1}: ` : `${idx + 1}. Tercih: `)}
                          <span className="text-emerald-700 dark:text-emerald-400">
                            {isEn
                              ? (want.category?.nameEn || want.category?.nameTr || want.categoryId || 'Any Category')
                              : (want.category?.nameTr || want.categoryId || 'Genel Kategori')}
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {want.minimumCondition && (
                          <span className="text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-2.5 py-0.5 rounded-md">
                            {isEn ? 'Min: ' : 'En az: '}
                            {getConditionLabel(want.minimumCondition, lang)}
                          </span>
                        )}
                        {want.isFlexible && (
                          <span className="text-[10px] font-bold bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 px-2.5 py-0.5 rounded-md">
                            {isEn ? 'Open to similar items' : 'Benzer ürünlere açık'}
                          </span>
                        )}
                      </div>
                    </div>

                    {(want.brand || want.model) && (
                      <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5 pl-7">
                        <span>🎯</span>
                        <span>{[want.brand, want.model].filter(Boolean).join(' ')}</span>
                      </div>
                    )}

                    {want.note && (
                      <div className="text-[11px] text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-950 rounded-xl px-3 py-1.5 border border-zinc-100 dark:border-zinc-800 pl-7 leading-relaxed">
                        {want.note}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white/90 dark:bg-zinc-900 rounded-2xl p-4 border border-emerald-200 dark:border-emerald-900/60 text-xs text-emerald-950 dark:text-zinc-200 leading-relaxed font-medium">
                {item.targetDescription || (isEn ? 'Open to all reasonable swap offers.' : 'Her türlü mantıklı takas teklifine açığım.')}
              </div>
            )}

            {item.wants && item.wants.length > 0 && item.targetDescription && (
              <div className="text-xs text-emerald-900/80 dark:text-emerald-300/90 bg-emerald-100/40 dark:bg-emerald-950/50 rounded-xl p-2.5 font-medium">
                <strong>{isEn ? 'General Note:' : 'Genel Not:'}</strong> {item.targetDescription}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-3">
            <h3 className="text-sm font-black text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
              {isEn ? 'Listing Description' : 'İlan Açıklaması'}
            </h3>
            <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
              {item.description}
            </p>
          </div>
        </div>

        {/* Right Column: Title, Details & Owner Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-5">
            {/* Category & Condition Badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-extrabold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 px-3 py-1 rounded-xl flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" />
                {isEn ? item.category.nameEn : item.category.nameTr}
              </span>

              <span className="text-xs font-extrabold bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 px-3 py-1 rounded-xl">
                {getConditionLabel(item.condition, lang)}
              </span>
            </div>

            <h1 className="text-xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight leading-snug">
              {item.title}
            </h1>

            {/* Meta */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{item.city}, {item.country}</span>
              </div>
              <div className="flex items-center gap-2">
                <ArrowLeftRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{getTradeMethodLabel(item.tradeMethod, lang)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-zinc-400 shrink-0" />
                <span>{item.viewCount} {isEn ? 'views' : 'görüntülenme'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-zinc-400 shrink-0" />
                <span>{new Date(item.createdAt).toLocaleDateString(isEn ? 'en-US' : 'tr-TR')}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
              {isOwner && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Link
                    href={`/items/${item.id}/edit`}
                    className="w-full bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-900 font-extrabold text-xs py-3 rounded-2xl transition-all flex items-center justify-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Edit Listing' : 'İlanı Düzenle'}</span>
                  </Link>
                  {item.status === 'AVAILABLE' && (
                    <Link
                      href={`/jetmatch?itemId=${item.id}`}
                      className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-xs py-3 rounded-2xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>{isEn ? 'JetMatch Matches' : 'JetMatch Eşleşmeleri'}</span>
                    </Link>
                  )}
                </div>
              )}

              <div className="pt-1 flex flex-col gap-3">
                <ItemDetailFavoriteButton itemId={item.id} initialIsFavorite={isFav} />

                {!isOwner && item.status === 'AVAILABLE' && (
                  <>
                    <ItemDetailOfferButton
                      item={{
                        id: item.id,
                        title: item.title,
                        images: item.images,
                        city: item.city,
                        condition: item.condition,
                        userId: item.userId,
                      }}
                      isLoggedIn={!!currentUser}
                    />
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 text-center">
                      {isEn
                        ? 'No cash offers accepted. Choose an item from your portfolio to propose a swap.'
                        : 'Para teklifi kabul edilmez. Kendi portföyünüzden eşya seçerek teklif yapabilirsiniz.'}
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Owner Trust Card -> Links to Public Profile */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                {isEn ? 'Listing Owner' : 'İlan Sahibi Profili'}
              </h4>
              <Link
                href={`/users/${item.user.id}`}
                className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                <span>{isEn ? 'View Profile' : 'Profili Gör'}</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <Link href={`/users/${item.user.id}`} className="flex items-center gap-4 group">
              <div className="relative w-14 h-14 rounded-2xl overflow-hidden border-2 border-emerald-600 bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center shrink-0">
                {item.user.avatar ? (
                  <Image
                    src={item.user.avatar}
                    alt={item.user.name}
                    fill
                    unoptimized={item.user.avatar.startsWith('data:')}
                    className="object-cover"
                  />
                ) : (
                  <span className="text-lg font-black text-emerald-700 dark:text-emerald-300">
                    {item.user.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <h5 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {item.user.name}
                </h5>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-zinc-400" />
                  {item.user.city}, {item.user.country}
                </p>
                <div className="flex items-center flex-wrap gap-2 mt-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-lg">
                    <ShieldCheck className="w-3 h-3" />
                    {ownerTrustScore}/100 JT
                  </span>
                  <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{item.user.rating.toFixed(1)}</span>
                    <span className="text-zinc-400 font-normal">({item.user.reviewCount})</span>
                  </span>
                  {ownerCompletedTrades > 0 && (
                    <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                      • {ownerCompletedTrades} {isEn ? 'swaps' : 'takas'}
                    </span>
                  )}
                </div>
              </div>
            </Link>

            {/* Contact Privacy Gate Notice */}
            <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 text-[11px] text-zinc-600 dark:text-zinc-400 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <p>
                <strong>{isEn ? 'Privacy Gate:' : 'Gizlilik İlkesi:'}</strong>{' '}
                {isEn
                  ? 'Phone and contact details are only revealed after both sides approve the trade.'
                  : 'Telefon ve iletişim bilgileri yalnızca iki taraf da takas teklifini onayladığında açılır.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
