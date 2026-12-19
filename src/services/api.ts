/**
 * Data access layer. Pages never import src/data directly — they go through
 * these functions (wrapped in TanStack Query hooks). In Release 2 each
 * function's body is replaced with a Supabase query (see supabase/migrations,
 * function `search_listings`), and the page code does not change.
 */
import type { Agency, Agent, Lang, Listing, SearchFilters, SearchResult } from '../types'
import { listings } from '../data/listings'
import { agencies, agents } from '../data/agencies'
import { cities, districts } from '../data/locations'
import { matches, PAGE_SIZE, sortListings } from '../features/search/filters'

const latency = () => new Promise((r) => setTimeout(r, 120))

const searchText = (l: Listing) => {
  const d = districts.find((x) => x.slug === l.districtSlug)
  const c = cities.find((x) => x.slug === l.citySlug)
  return [
    ...Object.values(l.title),
    ...Object.values(l.street),
    ...(d ? Object.values(d.name) : []),
    ...(c ? Object.values(c.name) : []),
    l.id,
  ].join(' ')
}

export async function searchListings(f: SearchFilters): Promise<SearchResult> {
  await latency()
  const all = sortListings(listings.filter((l) => matches(l, f, searchText)), f.sort)
  const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE))
  const page = Math.min(f.page, pages)
  return {
    items: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: all.length,
    page,
    pageSize: PAGE_SIZE,
    points: all,
  }
}

export async function getListing(id: string): Promise<Listing | null> {
  await latency()
  return listings.find((l) => l.id === id) ?? null
}

export async function getListingsByIds(ids: string[]): Promise<Listing[]> {
  await latency()
  return ids.map((id) => listings.find((l) => l.id === id)).filter((l): l is Listing => !!l)
}

export async function getSimilar(l: Listing, limit = 4): Promise<Listing[]> {
  await latency()
  return listings
    .filter((x) => x.id !== l.id && x.deal === l.deal && x.type === l.type && x.citySlug === l.citySlug)
    .sort(
      (a, b) =>
        Number(b.districtSlug === l.districtSlug) - Number(a.districtSlug === l.districtSlug) ||
        Math.abs(a.priceUsd - l.priceUsd) - Math.abs(b.priceUsd - l.priceUsd),
    )
    .slice(0, limit)
}

export async function getFeatured(limit = 8): Promise<Listing[]> {
  await latency()
  return sortListings(
    listings.filter((l) => l.deal === 'sale' && l.photos.length > 3 && (l.promoted || l.verified) && (l.type === 'apartment' || l.type === 'house')),
    'newest',
  ).slice(0, limit)
}

export async function getAgencies(): Promise<(Agency & { activeListings: number })[]> {
  await latency()
  return agencies.map((a) => ({
    ...a,
    activeListings: listings.filter((l) => a.agentIds.includes(l.agentId ?? '')).length,
  }))
}

export async function getAgency(slug: string) {
  await latency()
  const agency = agencies.find((a) => a.slug === slug)
  if (!agency) return null
  return {
    agency,
    agents: agents.filter((x) => x.agencySlug === slug),
    listings: sortListings(listings.filter((l) => agency.agentIds.includes(l.agentId ?? '')), 'newest'),
  }
}

export async function getAgent(slug: string): Promise<{ agent: Agent; agency?: Agency; listings: Listing[] } | null> {
  await latency()
  const agent = agents.find((a) => a.slug === slug)
  if (!agent) return null
  return {
    agent,
    agency: agencies.find((a) => a.slug === agent.agencySlug),
    listings: sortListings(listings.filter((l) => l.agentId === agent.id), 'newest'),
  }
}

export interface DistrictStats {
  slug: string
  citySlug: string
  sale: number
  rent: number
  daily: number
  medianPpmUsd: number | null
  medianRentUsd: number | null
}

const median = (xs: number[]) => {
  if (!xs.length) return null
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/** Computed from listings (sample). In production: a materialized view refreshed nightly. */
export async function getDistrictStats(): Promise<DistrictStats[]> {
  await latency()
  return districts.map((d) => {
    const ls = listings.filter((l) => l.districtSlug === d.slug && l.status === 'active')
    const saleApts = ls.filter((l) => l.deal === 'sale' && l.type === 'apartment')
    const rentApts = ls.filter((l) => l.deal === 'rent' && l.type === 'apartment')
    return {
      slug: d.slug,
      citySlug: d.citySlug,
      sale: ls.filter((l) => l.deal === 'sale').length,
      rent: ls.filter((l) => l.deal === 'rent').length,
      daily: ls.filter((l) => l.deal === 'daily').length,
      medianPpmUsd: median(saleApts.map((l) => l.priceUsd / l.areaM2)) ?? d.avgPpmUsd,
      medianRentUsd: median(rentApts.map((l) => l.priceUsd)),
    }
  })
}

export const localized = (v: Record<Lang, string>, lang: Lang) => v[lang] || v.en
