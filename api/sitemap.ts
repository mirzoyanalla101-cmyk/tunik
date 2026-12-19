/**
 * GET /sitemap.xml (rewritten to /api/sitemap in vercel.json)
 * Release 1: built from the sample data. Release 2: query Supabase for active
 * listings and locations instead (same output format).
 */
import { cities, districts } from '../src/data/locations'
import { agencies } from '../src/data/agencies'
import { listings } from '../src/data/listings'

const LANGS = ['hy', 'en', 'ru'] as const

export function GET(request: Request) {
  const origin = process.env.SITE_URL ?? new URL(request.url).origin
  const paths: { path: string; lastmod?: string }[] = [
    { path: '' }, { path: '/search?deal=sale' }, { path: '/search?deal=rent' }, { path: '/search?deal=daily' },
    { path: '/locations' }, { path: '/agencies' }, { path: '/mortgage' }, { path: '/market' }, { path: '/sell' },
    { path: '/pricing' }, { path: '/about' }, { path: '/help' }, { path: '/contact' },
    ...cities.map((c) => ({ path: `/locations/${c.slug}` })),
    ...districts.map((d) => ({ path: `/locations/${d.citySlug}/${d.slug}` })),
    ...agencies.map((a) => ({ path: `/agencies/${a.slug}` })),
    ...listings.filter((l) => l.status === 'active').map((l) => ({ path: `/listing/${l.id}`, lastmod: l.updatedAt.slice(0, 10) })),
  ]
  const esc = (s: string) => s.replace(/&/g, '&amp;')
  const urls = paths.flatMap(({ path, lastmod }) =>
    LANGS.map(
      (lang) => `  <url>
    <loc>${esc(`${origin}/${lang}${path}`)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}
${LANGS.map((alt) => `    <xhtml:link rel="alternate" hreflang="${alt}" href="${esc(`${origin}/${alt}${path}`)}"/>`).join('\n')}
  </url>`,
    ),
  )
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>`
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, s-maxage=3600' } })
}
