'use client'

import { useState, useEffect } from 'react'
import { getCountryByCode, guessCountryFromTimeZone } from '@/data/locations'

const GEO_CACHE_KEY = 'jetswap_detected_country'

export function useDetectedCountry() {
  const [countryCode, setCountryCode] = useState<string>('TR')
  const [isDetected, setIsDetected] = useState<boolean>(false)

  useEffect(() => {
    let mounted = true

    // 1. Check session cache first for instant UX
    try {
      const cached = sessionStorage.getItem(GEO_CACHE_KEY)
      if (cached && getCountryByCode(cached)) {
        setCountryCode(cached)
        setIsDetected(true)
        return
      }
    } catch {}

    // 2. Ask server (/api/geo uses Vercel/Cloudflare IP Geo headers)
    fetch('/api/geo')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!mounted) return
        let resolved = data?.countryCode as string | undefined

        // If server fell back to default (e.g. local dev without proxy headers), refine via browser timezone
        if (!resolved || data?.source === 'default' || data?.source === 'fallback') {
          try {
            const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
            const tzCountry = guessCountryFromTimeZone(tz)
            if (tzCountry) resolved = tzCountry
          } catch {}
        }

        if (resolved && getCountryByCode(resolved)) {
          setCountryCode(resolved)
          setIsDetected(true)
          try {
            sessionStorage.setItem(GEO_CACHE_KEY, resolved)
          } catch {}
        }
      })
      .catch(() => {
        if (!mounted) return
        try {
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
          const tzCountry = guessCountryFromTimeZone(tz)
          if (tzCountry) {
            setCountryCode(tzCountry)
            setIsDetected(true)
          }
        } catch {}
      })

    return () => {
      mounted = false
    }
  }, [])

  return { countryCode, isDetected }
}
