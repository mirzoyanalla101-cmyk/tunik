export type Lang = 'hy' | 'en' | 'ru'
export type Currency = 'AMD' | 'USD'
export type Localized = Record<Lang, string>

export type DealType = 'sale' | 'rent' | 'daily'
export type PropertyType = 'apartment' | 'house' | 'land' | 'commercial'
export type BuildingType = 'stone' | 'monolith' | 'panel' | 'brick'
export type Condition = 'designer' | 'renovated' | 'good' | 'needs_renovation' | 'white_frame'
export type Amenity =
  | 'balcony'
  | 'elevator'
  | 'parking'
  | 'furnished'
  | 'air_conditioning'
  | 'central_heating'
  | 'gas'
  | 'appliances'
  | 'view'
  | 'pets_allowed'
  | 'security'
  | 'garden'

export type ListingStatus = 'active' | 'paused' | 'expired' | 'sold' | 'rented' | 'pending_review'

export interface City {
  slug: string
  name: Localized
  region: Localized
  center: [number, number]
  zoom: number
  intro: Localized
}

export interface District {
  slug: string
  citySlug: string
  name: Localized
  center: [number, number]
  /** Average sale price per m² in USD (sample statistic) */
  avgPpmUsd: number
  intro: Localized
  traits: Localized[]
}

export interface Agency {
  slug: string
  name: string
  verified: boolean
  founded: number
  logoColor: string
  phone: string
  email: string
  address: Localized
  about: Localized
  rating: number
  reviewCount: number
  agentIds: string[]
}

export interface Agent {
  id: string
  slug: string
  name: Localized
  agencySlug: string | null
  phone: string
  languages: Lang[]
  verified: boolean
  yearsActive: number
}

export interface PricePoint {
  date: string // ISO date
  priceUsd: number
}

export interface Listing {
  id: string
  /** Every record in src/data is sample data. Real data will come from Supabase. */
  isSample: true
  deal: DealType
  type: PropertyType
  status: ListingStatus
  title: Localized
  description: Localized
  citySlug: string
  districtSlug: string
  street: Localized
  /** Exact point (never shown publicly unless owner opts in) */
  location: [number, number]
  /** Public, approximate point (offset ~150 m) */
  approxLocation: [number, number]
  showExactAddress: boolean
  /** Canonical price, always stored in USD for sample data; per month for rent, per night for daily */
  priceUsd: number
  areaM2: number
  landM2?: number
  rooms: number
  bedrooms: number
  bathrooms: number
  floor?: number
  floorsTotal?: number
  buildingType?: BuildingType
  condition: Condition
  ceilingHeight?: number
  yearBuilt?: number
  amenities: Amenity[]
  photos: string[]
  floorPlan?: number // floor plan template id
  videoUrl?: string
  tourUrl?: string
  priceHistory: PricePoint[]
  createdAt: string
  updatedAt: string
  agentId: string | null
  ownerName?: Localized
  ownerPhone?: string
  promoted: boolean
  verified: boolean
  views: number
}

export interface SearchFilters {
  deal: DealType
  types: PropertyType[]
  city?: string
  districts: string[]
  priceMin?: number
  priceMax?: number
  currency: Currency
  rooms: number[] // 4 means 4+
  areaMin?: number
  areaMax?: number
  floorMin?: number
  floorMax?: number
  notFirstFloor?: boolean
  notLastFloor?: boolean
  buildingTypes: BuildingType[]
  conditions: Condition[]
  amenities: Amenity[]
  q?: string
  sort: SortKey
  page: number
  bbox?: [number, number, number, number] // south, west, north, east
  polygon?: [number, number][]
}

export type SortKey = 'newest' | 'price_asc' | 'price_desc' | 'ppm_asc' | 'area_desc'

export interface SearchResult {
  items: Listing[]
  total: number
  page: number
  pageSize: number
  /** All matches (for the map), lightweight */
  points: Listing[]
}
