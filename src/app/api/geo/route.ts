import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getCountryByCode } from '@/data/locations'

export async function GET() {
  try {
    const hdrs = await headers()

    // 1. Check Vercel / Cloudflare / Reverse-proxy GeoIP headers
    const rawHeaderCountry =
      hdrs.get('x-vercel-ip-country') ||
      hdrs.get('cf-ipcountry') ||
      hdrs.get('x-country-code') ||
      hdrs.get('x-geo-country')

    if (rawHeaderCountry) {
      const normalized = rawHeaderCountry.trim().toUpperCase()
      const matched = getCountryByCode(normalized)
      if (matched && matched.code !== 'GLOBAL') {
        return NextResponse.json({
          success: true,
          countryCode: matched.code,
          countryNameTr: matched.name,
          countryNameEn: matched.nameEn,
          flag: matched.flag,
          source: 'geo-header',
        })
      }
    }

    // 2. Fallback: parse region subtag from Accept-Language (e.g. tr-TR, de-DE, en-GB, en-US)
    const acceptLang = hdrs.get('accept-language') || ''
    const regionMatch = acceptLang.match(/[a-z]{2,3}-([A-Z]{2})\b/)
    if (regionMatch && regionMatch[1]) {
      const matched = getCountryByCode(regionMatch[1])
      if (matched && matched.code !== 'GLOBAL') {
        return NextResponse.json({
          success: true,
          countryCode: matched.code,
          countryNameTr: matched.name,
          countryNameEn: matched.nameEn,
          flag: matched.flag,
          source: 'accept-language',
        })
      }
    }

    // 3. Default neutral fallback
    return NextResponse.json({
      success: true,
      countryCode: 'TR',
      countryNameTr: 'Türkiye',
      countryNameEn: 'Turkey',
      flag: '🇹🇷',
      source: 'default',
    })
  } catch {
    return NextResponse.json({
      success: true,
      countryCode: 'TR',
      countryNameTr: 'Türkiye',
      countryNameEn: 'Turkey',
      flag: '🇹🇷',
      source: 'fallback',
    })
  }
}
