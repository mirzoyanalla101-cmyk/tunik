import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { Listing, SearchFilters } from '../../types'
import * as api from '../../services/api'

export const qk = {
  search: (f: SearchFilters) => ['search', f] as const,
  listing: (id: string) => ['listing', id] as const,
}

export const useSearch = (f: SearchFilters, enabled = true) =>
  useQuery({ queryKey: qk.search(f), queryFn: () => api.searchListings(f), placeholderData: keepPreviousData, enabled })

export const useListing = (id: string) => useQuery({ queryKey: qk.listing(id), queryFn: () => api.getListing(id) })
export const useListingsByIds = (ids: string[]) =>
  useQuery({ queryKey: ['listings', ids], queryFn: () => api.getListingsByIds(ids), placeholderData: keepPreviousData })
export const useSimilar = (l?: Listing | null) =>
  useQuery({ queryKey: ['similar', l?.id], queryFn: () => api.getSimilar(l!), enabled: !!l })
export const useFeatured = () => useQuery({ queryKey: ['featured'], queryFn: () => api.getFeatured(8) })
export const useAgencies = () => useQuery({ queryKey: ['agencies'], queryFn: api.getAgencies })
export const useAgency = (slug: string) => useQuery({ queryKey: ['agency', slug], queryFn: () => api.getAgency(slug) })
export const useAgent = (slug: string) => useQuery({ queryKey: ['agent', slug], queryFn: () => api.getAgent(slug) })
export const useDistrictStats = () => useQuery({ queryKey: ['districtStats'], queryFn: api.getDistrictStats, staleTime: 5 * 60_000 })
