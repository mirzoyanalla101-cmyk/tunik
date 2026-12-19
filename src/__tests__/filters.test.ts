import { describe, expect, it } from 'vitest'
import { defaultFilters, matches, parseFilters, serializeFilters, sortListings, activeFilterCount } from '../features/search/filters'
import { pointInPolygon } from '../utils/geo'
import { listings } from '../data/listings'
import type { Listing } from '../types'

const base = listings[0]
const mk = (p: Partial<Listing>): Listing => ({ ...base, ...p })

describe('URL ↔ filters', () => {
  it('round-trips every supported filter', () => {
    const f = { ...defaultFilters(), deal: 'rent' as const, types: ['apartment' as const], city: 'yerevan', districts: ['kentron', 'arabkir'], priceMin: 300, priceMax: 900, rooms: [2, 4], amenities: ['balcony' as const], sort: 'price_asc' as const, page: 2, polygon: [[40.1, 44.5], [40.2, 44.5], [40.2, 44.6]] as [number, number][] }
    const back = parseFilters(serializeFilters(f))
    expect(back).toMatchObject({ deal: 'rent', types: ['apartment'], city: 'yerevan', districts: ['kentron', 'arabkir'], priceMin: 300, priceMax: 900, rooms: [2, 4], amenities: ['balcony'], sort: 'price_asc', page: 2 })
    expect(back.polygon).toHaveLength(3)
  })
  it('ignores invalid values from the URL', () => {
    const f = parseFilters(new URLSearchParams('deal=steal&type=castle,house&rooms=9,2&pmin=abc&sort=random&page=-3'))
    expect(f.deal).toBe('sale')
    expect(f.types).toEqual(['house'])
    expect(f.rooms).toEqual([2])
    expect(f.priceMin).toBeUndefined()
    expect(f.sort).toBe('newest')
    expect(f.page).toBe(1)
  })
  it('counts active filter groups', () => {
    expect(activeFilterCount(defaultFilters())).toBe(0)
    expect(activeFilterCount({ ...defaultFilters(), priceMin: 1, priceMax: 2, rooms: [1] })).toBe(2)
  })
})

describe('matching', () => {
  const f = defaultFilters()
  it('filters by deal, price and rooms (4 = 4+)', () => {
    const l = mk({ deal: 'sale', priceUsd: 100000, rooms: 5, status: 'active' })
    expect(matches(l, { ...f, rooms: [4] })).toBe(true)
    expect(matches(l, { ...f, priceMax: 90000 })).toBe(false)
    expect(matches(l, { ...f, deal: 'rent' })).toBe(false)
  })
  it('converts AMD price filters to USD', () => {
    const l = mk({ deal: 'sale', priceUsd: 100000, status: 'active' })
    expect(matches(l, { ...f, currency: 'AMD', priceMax: 386 * 100000 })).toBe(true)
    expect(matches(l, { ...f, currency: 'AMD', priceMax: 386 * 99000 })).toBe(false)
  })
  it('excludes inactive listings', () => {
    expect(matches(mk({ deal: 'sale', status: 'sold' }), f)).toBe(false)
  })
  it('applies floor rules', () => {
    const l = mk({ deal: 'sale', floor: 9, floorsTotal: 9, status: 'active' })
    expect(matches(l, { ...f, notLastFloor: true })).toBe(false)
    expect(matches(mk({ ...l, floor: 1 }), { ...f, notFirstFloor: true })).toBe(false)
  })
  it('sorts by price and puts promoted first by default', () => {
    const a = mk({ id: 'a', priceUsd: 3, promoted: false, createdAt: '2026-01-03' })
    const b = mk({ id: 'b', priceUsd: 1, promoted: true, createdAt: '2026-01-01' })
    const c = mk({ id: 'c', priceUsd: 2, promoted: false, createdAt: '2026-01-02' })
    expect(sortListings([a, b, c], 'price_asc').map((x) => x.id)).toEqual(['b', 'c', 'a'])
    expect(sortListings([a, b, c], 'newest').map((x) => x.id)).toEqual(['b', 'a', 'c'])
  })
})

describe('geo', () => {
  it('detects points inside a polygon', () => {
    const sq: [number, number][] = [[0, 0], [0, 10], [10, 10], [10, 0]]
    expect(pointInPolygon([5, 5], sq)).toBe(true)
    expect(pointInPolygon([15, 5], sq)).toBe(false)
  })
})

describe('sample data', () => {
  it('is generated, marked as sample and plausible', () => {
    expect(listings.length).toBeGreaterThan(100)
    expect(listings.every((l) => l.isSample && l.priceUsd > 0 && l.photos.length > 0)).toBe(true)
    expect(new Set(listings.map((l) => l.id)).size).toBe(listings.length)
  })
})
