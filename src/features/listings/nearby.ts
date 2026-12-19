/** SAMPLE nearby places derived from the listing id. Release 7: OpenStreetMap (Overpass) lookups cached per listing. */
export const NEARBY_KINDS = ['metro', 'school', 'kindergarten', 'supermarket', 'park', 'pharmacy'] as const
export type NearbyKind = (typeof NEARBY_KINDS)[number]

export function sampleNearby(id: string, citySlug: string): { kind: NearbyKind; minutes: number }[] {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return NEARBY_KINDS.filter((k) => k !== 'metro' || citySlug === 'yerevan')
    .map((kind, i) => ({ kind, minutes: 2 + ((h >> (i * 3)) % 14) }))
    .sort((a, b) => a.minutes - b.minutes)
}
