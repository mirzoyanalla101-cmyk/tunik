import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en'
import hy from './locales/hy'
import ru from './locales/ru'
import type { Lang } from '../types'

export const LANGS: Lang[] = ['hy', 'en', 'ru']
export const DEFAULT_LANG: Lang = 'hy'
export const isLang = (v: unknown): v is Lang => typeof v === 'string' && (LANGS as string[]).includes(v)

const STORAGE_KEY = 'tunik.lang'

export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isLang(saved)) return saved
  } catch {
    /* storage may be blocked */
  }
  const nav = typeof navigator !== 'undefined' ? navigator.languages ?? [navigator.language] : []
  for (const l of nav) {
    const code = l.slice(0, 2).toLowerCase()
    if (isLang(code)) return code
  }
  return DEFAULT_LANG
}

export function rememberLang(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    /* ignore */
  }
}

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, hy: { translation: hy }, ru: { translation: ru } },
  lng: DEFAULT_LANG,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
})

export default i18n
