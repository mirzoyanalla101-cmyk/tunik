import { Box, Button, Container, Drawer, Flex, Grid, Heading, HStack, IconButton, NativeSelect, Portal, SegmentGroup, SimpleGrid, Spinner, Stack, Text } from '@chakra-ui/react'
import { lazy, Suspense, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Link2, List, Map as MapIcon, PenLine, SlidersHorizontal, X } from 'lucide-react'
import { useBreakpointValue } from '@chakra-ui/react'
import { useLocale } from '../../hooks/useLocale'
import { useSearchState, type ViewMode } from '../../features/search/useSearchState'
import { useSearch } from '../../features/listings/queries'
import { activeFilterCount, defaultFilters, SORTS } from '../../features/search/filters'
import { FilterPanel } from '../../features/search/FilterPanel'
import { ListingCard } from '../../features/listings/ListingCard'
import { ListingGridSkeleton } from '../../components/common/ListingSkeleton'
import { EmptyState, ErrorState } from '../../components/common/States'
import { Seo } from '../../components/common/Seo'
import { toaster } from '../../components/common/toaster'
import { cityBySlug, districtBySlug } from '../../data/locations'
import type { DealType, SearchFilters, SortKey } from '../../types'

const MapView = lazy(() => import('../../features/map/MapView'))
const YEREVAN: [number, number] = [40.1812, 44.5136]

export function SearchPage() {
  const { t, l, currency } = useLocale()
  const { filters, view: urlView, mapPos, autoArea, update, write } = useSearchState()
  const isDesktop = useBreakpointValue({ base: false, lg: true }) ?? false
  const view: ViewMode = urlView ?? (isDesktop ? 'split' : 'list')
  const { data, isLoading, isError, refetch, isFetching } = useSearch(filters)
  const [hovered, setHovered] = useState<string | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [draft, setDraft] = useState<SearchFilters>(filters)
  const [drawing, setDrawing] = useState(false)
  const [drawPts, setDrawPts] = useState<[number, number][]>([])
  const [pendingBbox, setPendingBbox] = useState<[number, number, number, number] | null>(null)
  const [mapTouched, setMapTouched] = useState(!!mapPos)

  const draftCount = useSearch(draft, filtersOpen).data?.total
  const count = activeFilterCount(filters)

  const city = cityBySlug(filters.city)
  const district = filters.districts.length === 1 ? districtBySlug(filters.districts[0]) : undefined
  const where = district ? l(district.name) : city ? l(city.name) : null
  const what = t(`search.title.${filters.deal}`)
  const title = where ? t('search.titleIn', { what, where }) : what
  const center = mapPos?.center ?? district?.center ?? city?.center ?? YEREVAN
  const zoom = mapPos?.zoom ?? (district ? 14 : city?.zoom ?? 12)
  const total = data?.total ?? 0
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1

  const setView = (v: ViewMode) => write(filters, { view: v })
  const onViewChange = (bbox: [number, number, number, number], c: [number, number], z: number, byUser: boolean) => {
    if (!byUser) return
    setMapTouched(true)
    const mapParam = `${c[0].toFixed(5)},${c[1].toFixed(5)},${z}`
    if (autoArea && !filters.polygon) write({ ...filters, bbox, page: 1 }, { replace: true, map: mapParam })
    else {
      write(filters, { replace: true, map: mapParam })
      setPendingBbox(bbox)
    }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toaster.create({ title: t('search.copied') })
    } catch {
      toaster.create({ title: t('search.shareHint') })
    }
  }

  const showMap = view !== 'list'
  const showList = view !== 'map'
  const topOffset = { base: '86px', md: '96px' }

  const map = showMap && (
    <Box position="relative" h="100%" bg="bg.muted" borderRadius={view === 'split' ? 'lg' : '0'} overflow="hidden">
      <Suspense fallback={<Flex h="100%" align="center" justify="center"><Spinner color="accent" /></Flex>}>
        <MapView
          ariaLabel={t('search.view.map')}
          points={data?.points ?? []}
          currency={currency}
          center={center}
          zoom={zoom}
          highlightedId={hovered}
          polygon={filters.polygon}
          drawing={drawing}
          draft={drawPts}
          onDraftPoint={(p) => setDrawPts((d) => [...d, p])}
          onViewChange={onViewChange}
          fitToPoints={!mapTouched && !filters.bbox && !filters.polygon && !!data?.points.length}
          renderPopup={(lst) => <ListingCard listing={lst} variant="compact" />}
        />
      </Suspense>
      {/* Map toolbar */}
      <Stack position="absolute" top="3" left="3" right="3" zIndex="400" gap="2" align="flex-start" pointerEvents="none">
        <HStack gap="2" flexWrap="wrap" pointerEvents="auto">
          {!drawing && (
            <Button size="sm" bg="bg.surface" color="fg.default" boxShadow="md" _hover={{ bg: 'bg.subtle' }} onClick={() => { setDrawing(true); setDrawPts([]) }}>
              <PenLine size={15} />
              {t('search.draw')}
            </Button>
          )}
          {!drawing && !autoArea && pendingBbox && !filters.polygon && (
            <Button size="sm" colorPalette="ink" boxShadow="md" onClick={() => { update({ bbox: pendingBbox }); setPendingBbox(null) }}>
              {t('search.searchThisArea')}
            </Button>
          )}
          {(filters.polygon || filters.bbox) && !drawing && (
            <Button size="sm" bg="bg.surface" color="fg.default" boxShadow="md" onClick={() => update({ polygon: undefined, bbox: undefined })}>
              <X size={14} />
              {filters.polygon ? t('search.clearArea') : t('search.bboxActive')}
            </Button>
          )}
        </HStack>
        {!drawing && !filters.polygon && (
          <Box as="label" pointerEvents="auto" display="flex" alignItems="center" gap="2" bg="bg.surface" boxShadow="sm" borderRadius="md" px="2.5" py="1.5" fontSize="xs" cursor="pointer">
            <input type="checkbox" checked={autoArea} onChange={(e) => write(e.target.checked ? filters : { ...filters, bbox: undefined }, { auto: e.target.checked })} />
            {t('search.moveToSearch')}
          </Box>
        )}
        {drawing && (
          <Stack bg="bg.surface" boxShadow="md" borderRadius="md" p="3" gap="2" maxW="xs" pointerEvents="auto" role="dialog" aria-label={t('search.draw')}>
            <Text fontSize="sm">{t('search.drawHint')}</Text>
            <HStack>
              <Button size="sm" colorPalette="tuff" disabled={drawPts.length < 3} onClick={() => { update({ polygon: drawPts, bbox: undefined }); setDrawing(false); setDrawPts([]) }}>
                {t('search.finish')}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => { setDrawing(false); setDrawPts([]) }}>{t('search.cancel')}</Button>
            </HStack>
          </Stack>
        )}
      </Stack>
      {isFetching && (
        <Box position="absolute" bottom="3" left="3" zIndex="400" bg="bg.surface" borderRadius="full" p="1.5" boxShadow="sm"><Spinner size="xs" color="accent" /></Box>
      )}
    </Box>
  )

  const results = (
    <Stack gap="5" aria-live="polite" aria-busy={isFetching}>
      {(filters.polygon || filters.bbox) && (
        <Text fontSize="sm" color="fg.muted">{filters.polygon ? t('search.areaActive') : t('search.bboxActive')}</Text>
      )}
      {isLoading ? (
        <ListingGridSkeleton count={6} columns={view === 'split' ? { base: 1, md: 2 } : { base: 1, sm: 2, lg: 3 }} />
      ) : isError ? (
        <ErrorState title={t('search.errorTitle')} text={t('search.errorText')} onRetry={() => refetch()} retryLabel={t('search.retry')} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title={t('search.emptyTitle')}
          text={t('search.emptyText')}
          action={count > 0 || filters.bbox || filters.polygon ? <Button variant="outline" onClick={() => write({ ...defaultFilters(currency), deal: filters.deal })}>{t('search.resetAll')}</Button> : undefined}
        />
      ) : (
        <>
          <SimpleGrid columns={view === 'split' ? { base: 1, md: 2 } : { base: 1, sm: 2, lg: 3 }} gap="5" opacity={isFetching ? 0.6 : 1} transition="opacity .2s">
            {data.items.map((it, i) => (
              <ListingCard key={it.id} listing={it} eager={i < 2} highlighted={hovered === it.id} onHover={setHovered} />
            ))}
          </SimpleGrid>
          {pages > 1 && (
            <HStack justify="center" gap="3" pt="4" as="nav" aria-label="Pagination">
              <IconButton variant="outline" aria-label={t('search.prev')} disabled={data.page <= 1} onClick={() => { update({ page: data.page - 1 }); window.scrollTo({ top: 0 }) }}>
                <ChevronLeft size={18} />
              </IconButton>
              <Text fontSize="sm" color="fg.muted">{t('search.page', { page: data.page, pages })}</Text>
              <IconButton variant="outline" aria-label={t('search.next')} disabled={data.page >= pages} onClick={() => { update({ page: data.page + 1 }); window.scrollTo({ top: 0 }) }}>
                <ChevronRight size={18} />
              </IconButton>
            </HStack>
          )}
        </>
      )}
    </Stack>
  )

  const seoDesc = useMemo(() => `${title}. ${t('brand.tagline')}.`, [title, t])

  return (
    <>
      <Seo title={title} description={seoDesc} noindex={!!(filters.bbox || filters.polygon || filters.page > 1)} />
      {/* Toolbar */}
      <Box borderBottomWidth="1px" borderColor="border.subtle" bg="bg.canvas">
        <Container maxW={view === 'list' ? '7xl' : 'full'} px={{ base: '4', md: '6' }} py={{ base: '3', md: '4' }}>
          <Flex gap="3" align={{ base: 'stretch', md: 'center' }} direction={{ base: 'column', md: 'row' }}>
            <Box flex="1" minW="0">
              <Heading as="h1" fontFamily="heading" fontWeight="500" fontSize={{ base: 'xl', md: '2xl' }} lineHeight="1.2" truncate>{title}</Heading>
              <Text fontSize="sm" color="fg.muted">{isLoading ? '…' : t('search.results', { count: total })}</Text>
            </Box>
            <HStack gap="2" flexWrap="wrap">
              <SegmentGroup.Root size="sm" value={filters.deal} onValueChange={(e) => e.value && update({ deal: e.value as DealType })} bg="bg.muted">
                <SegmentGroup.Indicator bg="bg.surface" boxShadow="sm" />
                <SegmentGroup.Items items={(['sale', 'rent', 'daily'] as DealType[]).map((d) => ({ value: d, label: t(`deal.${d}`) }))} />
              </SegmentGroup.Root>
              <Button size="sm" variant="outline" bg="bg.surface" onClick={() => { setDraft(filters); setFiltersOpen(true) }}>
                <SlidersHorizontal size={15} />
                {t('search.filters')}{count > 0 && ` (${count})`}
              </Button>
              <NativeSelect.Root size="sm" w="auto">
                <NativeSelect.Field aria-label={t('search.sort')} value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortKey })} bg="bg.surface">
                  {SORTS.map((s) => <option key={s} value={s}>{t(`search.sortBy.${s}`)}</option>)}
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
              <SegmentGroup.Root size="sm" value={view} onValueChange={(e) => e.value && setView(e.value as ViewMode)} display={{ base: 'none', lg: 'inline-flex' }} bg="bg.muted">
                <SegmentGroup.Indicator bg="bg.surface" boxShadow="sm" />
                <SegmentGroup.Items items={(['list', 'split', 'map'] as ViewMode[]).map((v) => ({ value: v, label: t(`search.view.${v}`) }))} />
              </SegmentGroup.Root>
              <IconButton size="sm" variant="ghost" aria-label={t('search.copyLink')} title={t('search.shareHint')} onClick={copyLink}><Link2 size={16} /></IconButton>
            </HStack>
          </Flex>
          {count > 0 && (
            <Button variant="plain" size="xs" px="0" mt="1" color="accent" onClick={() => write({ ...defaultFilters(currency), deal: filters.deal })}>{t('search.resetAll')}</Button>
          )}
        </Container>
      </Box>

      {/* Body */}
      {view === 'split' ? (
        <Grid templateColumns="minmax(0, 1fr) minmax(0, 0.85fr)" gap="5" px="6" py="5">
          <Box>{results}</Box>
          <Box position="sticky" top="calc(64px + 20px)" h="calc(100dvh - 104px)">{map}</Box>
        </Grid>
      ) : view === 'map' ? (
        <Box h={{ base: `calc(100dvh - ${topOffset.base} - 120px)`, md: 'calc(100dvh - 210px)' }} minH="420px">{map}</Box>
      ) : (
        <Container maxW="7xl" px={{ base: '4', md: '6' }} py="5">{showList && results}</Container>
      )}

      {/* Mobile list/map toggle */}
      <Box position="fixed" bottom="5" left="50%" transform="translateX(-50%)" zIndex="docked" display={{ base: 'block', lg: 'none' }}>
        <Button borderRadius="full" colorPalette="ink" boxShadow="lg" onClick={() => setView(view === 'map' ? 'list' : 'map')}>
          {view === 'map' ? <List size={16} /> : <MapIcon size={16} />}
          {view === 'map' ? t('search.view.list') : t('search.view.map')}
        </Button>
      </Box>

      {/* Filters drawer (all screen sizes) */}
      <Drawer.Root open={filtersOpen} onOpenChange={(e) => setFiltersOpen(e.open)} placement={isDesktop ? 'end' : 'bottom'} size={isDesktop ? 'sm' : 'full'}>
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content bg="bg.canvas" borderTopRadius={{ base: 'xl', lg: '0' }} maxH={{ base: '92dvh', lg: '100dvh' }}>
              <Drawer.Header borderBottomWidth="1px" borderColor="border.subtle" py="3">
                <Drawer.Title fontSize="lg">{t('search.filters')}</Drawer.Title>
                <Drawer.CloseTrigger asChild>
                  <IconButton variant="ghost" size="sm" aria-label={t('nav.close')}><X size={18} /></IconButton>
                </Drawer.CloseTrigger>
              </Drawer.Header>
              <Drawer.Body py="0">
                <FilterPanel value={draft} onChange={setDraft} />
              </Drawer.Body>
              <Drawer.Footer borderTopWidth="1px" borderColor="border.subtle" gap="3">
                <Button variant="ghost" onClick={() => setDraft({ ...defaultFilters(currency), deal: draft.deal })}>{t('search.reset')}</Button>
                <Button flex="1" colorPalette="tuff" onClick={() => { write(draft); setFiltersOpen(false) }}>
                  {draftCount === undefined ? t('search.filters') : t('search.showResults', { count: draftCount })}
                </Button>
              </Drawer.Footer>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>

    </>
  )
}
