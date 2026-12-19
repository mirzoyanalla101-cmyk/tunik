import { useLocation } from 'react-router'
import { LANGS } from '../../i18n'
import { useLocale } from '../../hooks/useLocale'

interface Props {
  title: string
  description?: string
  image?: string
  /** Structured data (schema.org) */
  jsonLd?: object
  noindex?: boolean
}

const SITE = import.meta.env.VITE_SITE_URL ?? 'https://tunik.vercel.app'

/**
 * Per-page metadata using React 19 document metadata hoisting.
 * NOTE: in a client-rendered app crawlers only see this after JavaScript runs.
 * Release 8 adds server rendering / prerendering for listing and location pages
 * (see PLAN.md, section G).
 */
export function Seo({ title, description, image, jsonLd, noindex }: Props) {
  const { lang } = useLocale()
  const { pathname, search } = useLocation()
  const rest = pathname.replace(/^\/(hy|en|ru)/, '')
  const full = `${title} · Tunik`
  return (
    <>
      <title>{full}</title>
      {description && <meta name="description" content={description} />}
      <meta property="og:title" content={full} />
      {description && <meta property="og:description" content={description} />}
      {image && <meta property="og:image" content={image} />}
      <meta property="og:locale" content={lang} />
      {noindex && <meta name="robots" content="noindex" />}
      <link rel="canonical" href={`${SITE}/${lang}${rest}${noindex ? '' : canonicalSearch(search)}`} />
      {LANGS.map((l) => (
        <link key={l} rel="alternate" hrefLang={l} href={`${SITE}/${l}${rest}`} />
      ))}
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </>
  )
}

/** Canonical URLs for filter pages keep only the parameters that define an SEO landing page. */
function canonicalSearch(search: string) {
  const sp = new URLSearchParams(search)
  const keep = new URLSearchParams()
  for (const k of ['deal', 'type', 'city', 'district']) {
    const v = sp.get(k)
    if (v && !v.includes(',')) keep.set(k, v)
  }
  const s = keep.toString()
  return s ? `?${s}` : ''
}
