import type { Listing } from '../../types'

export const isNew = (l: Listing, now = Date.now()) => now - new Date(l.createdAt).getTime() < 7 * 86_400_000
export function priceDrop(l: Listing): { from: number; pct: number } | null {
  const h = l.priceHistory
  if (h.length < 2) return null
  const prev = h[h.length - 2].priceUsd
  const cur = h[h.length - 1].priceUsd
  return cur < prev ? { from: prev, pct: Math.round(((prev - cur) / prev) * 100) } : null
}
export const listingPath = (l: Listing) => `/listing/${l.id}`
