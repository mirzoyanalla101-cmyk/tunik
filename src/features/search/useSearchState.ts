import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { SearchFilters } from '../../types'
import { parseFilters, serializeFilters } from './filters'
import { useCurrency } from '../../hooks/useStore'

export type ViewMode = 'list' | 'split' | 'map'

/**
 * The URL is the single source of truth for search state: filters, sort, page,
 * view mode and map position. Sharing a link or pressing Back restores it.
 */
export function useSearchState() {
  const [sp, setSp] = useSearchParams()
  const [currency] = useCurrency()
  const filters = useMemo(() => parseFilters(sp, currency), [sp, currency])
  const view = (['list', 'split', 'map'].includes(sp.get('view') ?? '') ? sp.get('view') : undefined) as ViewMode | undefined
  const mapPos = useMemo(() => {
    const m = sp.get('map')?.split(',').map(Number)
    return m && m.length === 3 && m.every(Number.isFinite) ? { center: [m[0], m[1]] as [number, number], zoom: m[2] } : undefined
  }, [sp])
  const autoArea = sp.get('auto') === '1'

  const write = useCallback(
    (next: SearchFilters, opts?: { replace?: boolean; view?: ViewMode; map?: string | null; auto?: boolean }) => {
      const extra = {
        view: opts?.view ?? view,
        map: opts?.map === null ? undefined : (opts?.map ?? sp.get('map') ?? undefined),
        auto: (opts?.auto ?? autoArea) ? '1' : undefined,
      }
      setSp(serializeFilters(next, extra), { replace: opts?.replace })
    },
    [setSp, sp, view, autoArea],
  )

  /** Update filters; any change other than page resets to page 1. */
  const update = useCallback(
    (patch: Partial<SearchFilters>, opts?: { replace?: boolean }) => {
      const next = { ...filters, ...patch }
      if (!('page' in patch)) next.page = 1
      write(next, opts)
    },
    [filters, write],
  )

  return { filters, view, mapPos, autoArea, update, write }
}
