import type {
  Amenity,
  BuildingType,
  Condition,
  Currency,
  DealType,
  Listing,
  PropertyType,
  SearchFilters,
  SortKey,
} from '../../types'
import { convertToUsd } from '../../utils/money'
import { inBbox, pointInPolygon } from '../../utils/geo'

export const DEALS: DealType[] = ['sale', 'rent', 'daily']
export const PROPERTY_TYPES: PropertyType[] = ['apartment', 'house', 'land', 'commercial']
export const BUILDING_TYPES: BuildingType[] = ['stone', 'monolith', 'panel', 'brick']
export const CONDITIONS: Condition[] = ['designer', 'renovated', 'good', 'needs_renovation', 'white_frame']
export const AMENITIES: Amenity[] = [
  'balcony', 'elevator', 'parking', 'furnished', 'air_conditioning', 'central_heating',
  'gas', 'appliances', 'view', 'pets_allowed', 'security', 'garden',
]
export const SORTS: SortKey[] = ['newest', 'price_asc', 'price_desc', 'ppm_asc', 'area_desc']
export const ROOM_OPTIONS = [1, 2, 3, 4] // 4 = 4+
export const PAGE_SIZE = 18

export const defaultFilters = (currency: Currency = 'USD'): SearchFilters => ({
  deal: 'sale',
  types: [],
  districts: [],
  currency,
  rooms: [],
  buildingTypes: [],
  conditions: [],
  amenities: [],
  sort: 'newest',
  page: 1,
})

const list = <T extends string>(v: string | null, allowed: readonly T[]): T[] =>
  v ? (v.split(',').filter((x) => (allowed as readonly string[]).includes(x)) as T[]) : []
const num = (v: string | null): number | undefined => {
  if (v === null || v.trim() === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}
const r5 = (n: number) => Math.round(n * 1e5) / 1e5

/** URL → filters. Unknown or invalid values are ignored, never trusted. */
export function parseFilters(sp: URLSearchParams, fallbackCurrency: Currency = 'USD'): SearchFilters {
  const f = defaultFilters(fallbackCurrency)
  const deal = sp.get('deal')
  if (deal && (DEALS as string[]).includes(deal)) f.deal = deal as DealType
  f.types = list(sp.get('type'), PROPERTY_TYPES)
  f.city = sp.get('city') ?? undefined
  f.districts = sp.get('district')?.split(',').filter(Boolean) ?? []
  f.priceMin = num(sp.get('pmin'))
  f.priceMax = num(sp.get('pmax'))
  const cur = sp.get('cur')
  if (cur === 'USD' || cur === 'AMD') f.currency = cur
  f.rooms = (sp.get('rooms')?.split(',').map(Number).filter((n) => ROOM_OPTIONS.includes(n)) ?? [])
  f.areaMin = num(sp.get('amin'))
  f.areaMax = num(sp.get('amax'))
  f.floorMin = num(sp.get('fmin'))
  f.floorMax = num(sp.get('fmax'))
  f.notFirstFloor = sp.get('nf1') === '1' || undefined
  f.notLastFloor = sp.get('nfl') === '1' || undefined
  f.buildingTypes = list(sp.get('bt'), BUILDING_TYPES)
  f.conditions = list(sp.get('cond'), CONDITIONS)
  f.amenities = list(sp.get('amen'), AMENITIES)
  f.q = sp.get('q')?.slice(0, 80) || undefined
  const sort = sp.get('sort')
  if (sort && (SORTS as string[]).includes(sort)) f.sort = sort as SortKey
  f.page = Math.max(1, Math.floor(num(sp.get('page')) ?? 1))
  const bbox = sp.get('bbox')?.split(',').map(Number)
  if (bbox && bbox.length === 4 && bbox.every(Number.isFinite)) f.bbox = bbox as [number, number, number, number]
  const poly = sp
    .get('poly')
    ?.split(';')
    .map((p) => p.split(',').map(Number) as [number, number])
    .filter((p) => p.length === 2 && p.every(Number.isFinite))
  if (poly && poly.length >= 3) f.polygon = poly
  return f
}

/** Filters → URL. Only non-default values are written, so URLs stay short. */
export function serializeFilters(f: SearchFilters, extra?: Record<string, string | undefined>): URLSearchParams {
  const sp = new URLSearchParams()
  sp.set('deal', f.deal)
  if (f.types.length) sp.set('type', f.types.join(','))
  if (f.city) sp.set('city', f.city)
  if (f.districts.length) sp.set('district', f.districts.join(','))
  if (f.priceMin !== undefined) sp.set('pmin', String(f.priceMin))
  if (f.priceMax !== undefined) sp.set('pmax', String(f.priceMax))
  if (f.priceMin !== undefined || f.priceMax !== undefined) sp.set('cur', f.currency)
  if (f.rooms.length) sp.set('rooms', f.rooms.join(','))
  if (f.areaMin !== undefined) sp.set('amin', String(f.areaMin))
  if (f.areaMax !== undefined) sp.set('amax', String(f.areaMax))
  if (f.floorMin !== undefined) sp.set('fmin', String(f.floorMin))
  if (f.floorMax !== undefined) sp.set('fmax', String(f.floorMax))
  if (f.notFirstFloor) sp.set('nf1', '1')
  if (f.notLastFloor) sp.set('nfl', '1')
  if (f.buildingTypes.length) sp.set('bt', f.buildingTypes.join(','))
  if (f.conditions.length) sp.set('cond', f.conditions.join(','))
  if (f.amenities.length) sp.set('amen', f.amenities.join(','))
  if (f.q) sp.set('q', f.q)
  if (f.sort !== 'newest') sp.set('sort', f.sort)
  if (f.page > 1) sp.set('page', String(f.page))
  if (f.bbox) sp.set('bbox', f.bbox.map(r5).join(','))
  if (f.polygon) sp.set('poly', f.polygon.map((p) => p.map(r5).join(',')).join(';'))
  for (const [k, v] of Object.entries(extra ?? {})) if (v) sp.set(k, v)
  return sp
}

/** How many filters (beyond deal) are active — for the "Filters (3)" button */
export function activeFilterCount(f: SearchFilters): number {
  return [
    f.types.length > 0,
    f.city !== undefined || f.districts.length > 0,
    f.priceMin !== undefined || f.priceMax !== undefined,
    f.rooms.length > 0,
    f.areaMin !== undefined || f.areaMax !== undefined,
    f.floorMin !== undefined || f.floorMax !== undefined || !!f.notFirstFloor || !!f.notLastFloor,
    f.buildingTypes.length > 0,
    f.conditions.length > 0,
    f.amenities.length > 0,
  ].filter(Boolean).length
}

export function matches(l: Listing, f: SearchFilters, searchText?: (l: Listing) => string): boolean {
  if (l.status !== 'active') return false
  if (l.deal !== f.deal) return false
  if (f.types.length && !f.types.includes(l.type)) return false
  if (f.city && l.citySlug !== f.city) return false
  if (f.districts.length && !f.districts.includes(l.districtSlug)) return false
  if (f.priceMin !== undefined && l.priceUsd < convertToUsd(f.priceMin, f.currency)) return false
  if (f.priceMax !== undefined && l.priceUsd > convertToUsd(f.priceMax, f.currency)) return false
  if (f.rooms.length && !f.rooms.some((r) => (r === 4 ? l.rooms >= 4 : l.rooms === r))) return false
  if (f.areaMin !== undefined && l.areaM2 < f.areaMin) return false
  if (f.areaMax !== undefined && l.areaM2 > f.areaMax) return false
  if (f.floorMin !== undefined && (l.floor ?? -1) < f.floorMin) return false
  if (f.floorMax !== undefined && (l.floor ?? Infinity) > f.floorMax) return false
  if (f.notFirstFloor && l.floor === 1) return false
  if (f.notLastFloor && l.floor !== undefined && l.floor === l.floorsTotal) return false
  if (f.buildingTypes.length && (!l.buildingType || !f.buildingTypes.includes(l.buildingType))) return false
  if (f.conditions.length && !f.conditions.includes(l.condition)) return false
  if (f.amenities.length && !f.amenities.every((a) => l.amenities.includes(a))) return false
  if (f.bbox && !inBbox(l.approxLocation, f.bbox)) return false
  if (f.polygon && !pointInPolygon(l.approxLocation, f.polygon)) return false
  if (f.q && searchText) {
    const hay = searchText(l).toLowerCase()
    if (!f.q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false
  }
  return true
}

export function sortListings(items: Listing[], sort: SortKey): Listing[] {
  const arr = [...items]
  const ppm = (l: Listing) => (l.areaM2 ? l.priceUsd / l.areaM2 : Infinity)
  switch (sort) {
    case 'price_asc':
      return arr.sort((a, b) => a.priceUsd - b.priceUsd)
    case 'price_desc':
      return arr.sort((a, b) => b.priceUsd - a.priceUsd)
    case 'ppm_asc':
      return arr.sort((a, b) => ppm(a) - ppm(b))
    case 'area_desc':
      return arr.sort((a, b) => b.areaM2 - a.areaM2)
    default:
      // Promoted listings first (paid feature in Release 6), then newest
      return arr.sort(
        (a, b) => Number(b.promoted) - Number(a.promoted) || b.createdAt.localeCompare(a.createdAt),
      )
  }
}
