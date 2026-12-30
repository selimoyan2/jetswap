'use client'

import React, { useRef, useState } from 'react'
import { Upload, X, Star, ImagePlus, Loader2, AlertCircle } from 'lucide-react'
import { useLanguage } from '@/i18n'

interface ImageUploaderProps {
  images: string[]
  onChange: (images: string[]) => void
  maxImages?: number
}

const MAX_DIMENSION = 1200
const JPEG_QUALITY = 0.82
const MAX_FILE_SIZE_MB = 10

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('File read failed'))
    reader.onload = (e) => {
      const img = new window.Image()
      img.onerror = () => reject(new Error('Invalid image'))
      img.onload = () => {
        let { width, height } = img
        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
          if (width >= height) {
            height = Math.round((height * MAX_DIMENSION) / width)
            width = MAX_DIMENSION
          } else {
            width = Math.round((width * MAX_DIMENSION) / height)
            height = MAX_DIMENSION
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Canvas context unavailable'))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        const dataUrl = canvas.toDataURL('image/webp', JPEG_QUALITY)
        if (dataUrl.startsWith('data:image/webp')) {
          resolve(dataUrl)
        } else {
          resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY))
        }
      }
      img.src = e.target?.result as string
    }
    reader.readAsDataURL(file)
  })
}

export function ImageUploader({ images, onChange, maxImages = 6 }: ImageUploaderProps) {
  const { language } = useLanguage()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    setError('')

    const remaining = maxImages - images.length
    if (remaining <= 0) {
      setError(
        language === 'en'
          ? `Maximum ${maxImages} photos allowed.`
          : `En fazla ${maxImages} fotoğraf ekleyebilirsiniz.`
      )
      return
    }

    const files = Array.from(fileList).slice(0, remaining)
    setProcessing(true)
    const newUrls: string[] = []

    try {
      for (const file of files) {
        if (!file.type.startsWith('image/')) {
          setError(
            language === 'en'
              ? 'Only image files (JPG, PNG, WebP) are supported.'
              : 'Yalnızca görsel dosyaları (JPG, PNG, WebP) desteklenir.'
          )
          continue
        }
        if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
          setError(
            language === 'en'
              ? `Each photo must be under ${MAX_FILE_SIZE_MB}MB.`
              : `Her fotoğraf en fazla ${MAX_FILE_SIZE_MB}MB olmalıdır.`
          )
          continue
        }
        const compressed = await compressImageToDataUrl(file)
        newUrls.push(compressed)
      }

      if (newUrls.length > 0) {
        onChange([...images, ...newUrls])
      }
    } catch {
      setError(
        language === 'en'
          ? 'Could not process one or more photos.'
          : 'Fotoğraf işlenirken bir hata oluştu.'
      )
    } finally {
      setProcessing(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleRemove = (index: number) => {
    onChange(images.filter((_, i) => i !== index))
  }

  const handleSetCover = (index: number) => {
    if (index === 0) return
    const copy = [...images]
    const [picked] = copy.splice(index, 1)
    copy.unshift(picked)
    onChange(copy)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
          {language === 'en' ? 'Item Photos' : 'Eşya Fotoğrafları'} ({images.length}/{maxImages})
        </label>
        <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
          {language === 'en' ? 'First photo is cover' : 'İlk fotoğraf kapak olur'}
        </span>
      </div>

      {/* Dropzone */}
      {images.length < maxImages && (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            handleFiles(e.dataTransfer.files)
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
              : 'border-zinc-300 dark:border-zinc-700 bg-zinc-50/80 dark:bg-zinc-950/50 hover:border-emerald-400 dark:hover:border-emerald-600'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />
          <div className="flex flex-col items-center gap-2">
            {processing ? (
              <Loader2 className="w-7 h-7 text-emerald-600 animate-spin" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </div>
            )}
            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
              {processing
                ? (language === 'en' ? 'Optimizing photos...' : 'Fotoğraflar optimize ediliyor...')
                : (language === 'en' ? 'Click or drag photos here' : 'Fotoğraf yüklemek için tıklayın veya sürükleyin')}
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {language === 'en'
                ? 'JPG, PNG, WebP — Auto-compressed for fast loading'
                : 'JPG, PNG, WebP — Hızlı yükleme için otomatik sıkıştırılır'}
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Thumbnails Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {images.map((src, idx) => (
            <div
              key={idx}
              className={`relative aspect-square rounded-xl overflow-hidden border-2 group ${
                idx === 0
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                  : 'border-zinc-200 dark:border-zinc-700'
              }`}
            >
              <img src={src} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
              {idx === 0 ? (
                <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-emerald-600/90 text-white text-[9px] font-bold flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5 fill-white" />
                  {language === 'en' ? 'Cover' : 'Kapak'}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSetCover(idx)}
                  className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-black/70 text-white text-[9px] font-bold opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  title={language === 'en' ? 'Set as cover' : 'Kapak yap'}
                >
                  {language === 'en' ? 'Make cover' : 'Kapak yap'}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer transition-colors"
                title={language === 'en' ? 'Remove' : 'Kaldır'}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          {images.length < maxImages && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="aspect-square rounded-xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 flex flex-col items-center justify-center gap-1 text-zinc-400 hover:text-emerald-600 transition-colors cursor-pointer"
            >
              <ImagePlus className="w-5 h-5" />
              <span className="text-[10px] font-bold">{language === 'en' ? 'Add' : 'Ekle'}</span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
