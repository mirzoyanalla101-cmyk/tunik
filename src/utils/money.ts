import type { Currency, DealType, Lang } from '../types'

/**
 * SAMPLE exchange rate. In Release 8 a scheduled job stores the Central Bank of
 * Armenia rate daily in the exchange_rates table and the app reads it from there.
 */
export const SAMPLE_USD_AMD = 386

export function convertFromUsd(usd: number, currency: Currency, rate = SAMPLE_USD_AMD): number {
  return currency === 'USD' ? usd : usd * rate
}

export function convertToUsd(amount: number, currency: Currency, rate = SAMPLE_USD_AMD): number {
  return currency === 'USD' ? amount : amount / rate
}

const localeOf: Record<Lang, string> = { en: 'en-US', hy: 'hy-AM', ru: 'ru-RU' }

export function formatMoney(usd: number, currency: Currency, lang: Lang, rate = SAMPLE_USD_AMD): string {
  const value = convertFromUsd(usd, currency, rate)
  const rounded = currency === 'AMD' ? Math.round(value / 1000) * 1000 || Math.round(value) : Math.round(value)
  const num = new Intl.NumberFormat(localeOf[lang], { maximumFractionDigits: 0 }).format(rounded)
  return currency === 'USD' ? `$${num}` : `${num} ֏`
}

/** Compact form for map markers: $185K, 72M ֏ */
export function formatMoneyShort(usd: number, currency: Currency, rate = SAMPLE_USD_AMD): string {
  const v = convertFromUsd(usd, currency, rate)
  const sym = currency === 'USD' ? '$' : ''
  const suf = currency === 'AMD' ? ' ֏' : ''
  if (v >= 1_000_000) return `${sym}${trim(v / 1_000_000)}M${suf}`
  if (v >= 1_000) return `${sym}${trim(v / 1_000)}K${suf}`
  return `${sym}${Math.round(v)}${suf}`
}
const trim = (n: number) => (n >= 100 ? Math.round(n).toString() : n.toFixed(1).replace(/\.0$/, ''))

export function formatNumber(n: number, lang: Lang) {
  return new Intl.NumberFormat(localeOf[lang], { maximumFractionDigits: 1 }).format(n)
}

export function pricePerM2(priceUsd: number, areaM2: number): number {
  if (!areaM2) return 0
  return priceUsd / areaM2
}

export function priceSuffixKey(deal: DealType): string | null {
  if (deal === 'rent') return 'price.perMonth'
  if (deal === 'daily') return 'price.perNight'
  return null
}

export function formatDate(iso: string, lang: Lang) {
  return new Intl.DateTimeFormat(localeOf[lang], { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))
}
