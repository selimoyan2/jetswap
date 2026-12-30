'use client'

import React, { useState, useEffect } from 'react'
import { X, User as UserIcon, Phone, MapPin, Building, ShieldCheck, Check, Globe, Loader2, AlertCircle } from 'lucide-react'
import { User } from '@/types'
import { COUNTRIES, getCitiesForCountry } from '@/data/locations'
import { useLanguage } from '@/i18n'
import { useAuth } from '@/context/auth-context'

interface EditProfileModalProps {
  isOpen: boolean
  onClose: () => void
  currentUser: User
  onUpdateUser: (updated: User) => void
}

const AVATAR_OPTIONS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
]

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdateUser,
}) => {
  const { t, language } = useLanguage()
  const { setUser } = useAuth()
  const [name, setName] = useState(currentUser.name)
  const [phone, setPhone] = useState(currentUser.phone || '')
  const [country, setCountry] = useState(currentUser.country || 'TR')
  const [city, setCity] = useState(currentUser.city || 'İstanbul')
  const [bio, setBio] = useState((currentUser as User & { bio?: string }).bio || '')
  const [selectedAvatar, setSelectedAvatar] = useState(currentUser.avatar || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [savedSuccess, setSavedSuccess] = useState(false)

  useEffect(() => {
    setName(currentUser.name)
    setPhone(currentUser.phone || '')
    setCountry(currentUser.country || 'TR')
    setCity(currentUser.city || 'İstanbul')
    setBio((currentUser as User & { bio?: string }).bio || '')
    setSelectedAvatar(currentUser.avatar || '')
    setError('')
  }, [currentUser, isOpen])

  if (!isOpen) return null

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          country,
          city: city.trim(),
          bio: bio.trim(),
          avatar: selectedAvatar,
        }),
      })
      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data?.error?.message || (language === 'en' ? 'Failed to update profile.' : 'Profil güncellenemedi.'))
        setSaving(false)
        return
      }

      setUser(data.data)
      onUpdateUser(data.data)
      setSavedSuccess(true)
      setTimeout(() => {
        setSavedSuccess(false)
        onClose()
      }, 1000)
    } catch {
      setError(language === 'en' ? 'Connection error. Please try again.' : 'Bağlantı hatası. Lütfen tekrar deneyin.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-zinc-200 dark:border-zinc-800">
        {/* Header */}
        <div className="sticky top-0 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 flex items-center justify-center font-bold">
              <UserIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-black text-base text-zinc-900 dark:text-zinc-100">{t.profile.title}</h3>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{t.profile.subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {savedSuccess ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto animate-bounce">
              <Check className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-black text-zinc-900 dark:text-zinc-100">{t.profile.savedSuccess}</h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{t.common.success}</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Avatar Seçimi */}
            <div>
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 block mb-2">
                {t.profile.selectAvatar}
              </label>
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {AVATAR_OPTIONS.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedAvatar(img)}
                    className={`relative w-12 h-12 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                      selectedAvatar === img
                        ? 'border-emerald-600 ring-4 ring-emerald-500/20 scale-105'
                        : 'border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600'
                    }`}
                  >
                    <img src={img} alt="Avatar" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Ad & Soyad */}
            <div>
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                {t.profile.fullName} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-medium"
                />
                <UserIcon className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
              </div>
            </div>

            {/* Telefon */}
            <div>
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                {t.profile.phone}
                <span className="text-[10px] text-zinc-400 font-normal ml-1">{t.auth.phoneHint}</span>
              </label>
              <div className="relative">
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+90 5XX XXX XX XX"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-medium"
                />
                <Phone className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
              </div>
            </div>

            {/* Hakkımda / Bio */}
            <div>
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                {language === 'en' ? 'Short Bio' : 'Kısa Biyografi'}
              </label>
              <textarea
                rows={2}
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder={language === 'en' ? 'Tell other swappers what you usually trade...' : 'Genelde hangi tür eşyaları takasladığınızı kısaca yazın...'}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-medium resize-none"
              />
            </div>

            {/* Ülke & Şehir */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {t.profile.country} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={country}
                    onChange={e => {
                      const val = e.target.value
                      setCountry(val)
                      const nextCities = getCitiesForCountry(val)
                      setCity(nextCities[0] || '')
                    }}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-medium cursor-pointer"
                  >
                    {COUNTRIES.map(c => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {language === 'en' ? c.nameEn : c.name}
                      </option>
                    ))}
                  </select>
                  <Globe className="w-4 h-4 text-zinc-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {t.profile.city} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  {getCitiesForCountry(country).length > 0 ? (
                    <select
                      value={city}
                      onChange={e => setCity(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-medium cursor-pointer"
                    >
                      {getCitiesForCountry(country).map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={e => setCity(e.target.value)}
                      placeholder={t.auth.cityPlaceholder}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-medium"
                    />
                  )}
                  <Building className="w-4 h-4 text-zinc-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* JetTrust Bilgi Kutusu */}
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-2xl text-[11px] text-emerald-900 dark:text-emerald-300 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>{t.trustCenter.currentScore}:</span>
              </div>
              <span className="font-black text-emerald-800 dark:text-emerald-200 bg-white dark:bg-zinc-900 px-2 py-0.5 rounded-md border border-emerald-300 dark:border-emerald-800">
                {currentUser.jetTrust}/100
              </span>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs py-3.5 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{t.profile.saveChanges}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
