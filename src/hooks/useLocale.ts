import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { isLang, DEFAULT_LANG } from '../i18n'
import type { DealType, Lang, Localized } from '../types'
import { useCurrency } from './useStore'
import { formatMoney, formatMoneyShort, formatNumber, formatDate, SAMPLE_USD_AMD } from '../utils/money'

/** One hook for everything locale-related: language, translations, links and money. */
export function useLocale() {
  const { t } = useTranslation()
  const params = useParams()
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG
  const [currency, setCurrency] = useCurrency()

  const path = (p: string) => `/${lang}${p.startsWith('/') ? p : `/${p}`}`.replace(/\/$/, '') || `/${lang}`
  const l = (v: Localized | undefined) => (v ? v[lang] || v.en : '')
  const money = (usd: number) => formatMoney(usd, currency, lang)
  const moneyShort = (usd: number) => formatMoneyShort(usd, currency)
  const num = (n: number) => formatNumber(n, lang)
  const date = (iso: string) => formatDate(iso, lang)
  const priceSuffix = (deal: DealType) =>
    deal === 'rent' ? t('price.perMonth') : deal === 'daily' ? t('price.perNight') : ''

  return { t, lang, path, l, money, moneyShort, num, date, currency, setCurrency, priceSuffix, rate: SAMPLE_USD_AMD }
}
