import { Badge, Box, Breadcrumb, Button, Container, Flex, Heading, HStack, LinkBox, LinkOverlay, SimpleGrid, Stack, Text } from '@chakra-ui/react'
import { Link as RouterLink, useParams } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { useLocale } from '../../hooks/useLocale'
import { cities, cityBySlug, districtBySlug, districtsOfCity } from '../../data/locations'
import { useDistrictStats, useSearch } from '../../features/listings/queries'
import { defaultFilters } from '../../features/search/filters'
import { ListingCard } from '../../features/listings/ListingCard'
import { ListingGridSkeleton } from '../../components/common/ListingSkeleton'
import { EmptyState } from '../../components/common/States'
import { Seo } from '../../components/common/Seo'
import type { DistrictStats } from '../../services/api'

function sum(stats: DistrictStats[] | undefined, citySlug: string) {
  const s = stats?.filter((x) => x.citySlug === citySlug) ?? []
  return { sale: s.reduce((a, x) => a + x.sale, 0), rent: s.reduce((a, x) => a + x.rent, 0), daily: s.reduce((a, x) => a + x.daily, 0) }
}

export function LocationsPage() {
  const { t, l, path } = useLocale()
  const { data } = useDistrictStats()
  return (
    <Container maxW="7xl" px={{ base: '4', md: '6' }} py={{ base: '8', md: '12' }}>
      <Seo title={t('locations.title')} description={t('locations.subtitle')} />
      <Heading as="h1" textStyle="h1">{t('locations.title')}</Heading>
      <Text color="fg.muted" mt="2" mb="10">{t('locations.subtitle')}</Text>
      <Stack gap="12">
        {cities.map((c) => {
          const s = sum(data, c.slug)
          const ds = districtsOfCity(c.slug)
          return (
            <Box key={c.slug} as="section">
              <Flex justify="space-between" align="baseline" gap="4" borderBottomWidth="1px" borderColor="border.default" pb="3" mb="4">
                <Box>
                  <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="2xl"><RouterLink to={path(`/locations/${c.slug}`)}>{l(c.name)}</RouterLink></Heading>
                  <Text fontSize="sm" color="fg.muted">{l(c.region)} · {t('home.listingsCount', { count: s.sale + s.rent + s.daily })}</Text>
                </Box>
                <Button asChild variant="ghost" size="sm" color="accent"><RouterLink to={path(`/locations/${c.slug}`)}>{t('home.viewAll')}<ArrowRight size={15} /></RouterLink></Button>
              </Flex>
              {ds.length > 1 && (
                <Flex gap="2" wrap="wrap">
                  {ds.map((d) => (
                    <Button key={d.slug} asChild size="sm" variant="outline" bg="bg.surface" borderRadius="full" fontWeight="500">
                      <RouterLink to={path(`/locations/${c.slug}/${d.slug}`)}>{l(d.name)}</RouterLink>
                    </Button>
                  ))}
                </Flex>
              )}
            </Box>
          )
        })}
      </Stack>
    </Container>
  )
}

function StatTiles({ items }: { items: [string, string][] }) {
  return (
    <SimpleGrid columns={{ base: 2, md: items.length }} gap="3">
      {items.map(([v, k]) => (
        <Box key={k} p="4" bg="bg.surface" borderRadius="lg" borderWidth="1px" borderColor="border.subtle">
          <Text textStyle="price" fontSize="xl">{v}</Text>
          <Text fontSize="xs" color="fg.muted" mt="0.5">{k}</Text>
        </Box>
      ))}
    </SimpleGrid>
  )
}

function LatestListings({ city, district, placeName }: { city: string; district?: string; placeName: string }) {
  const { t, path } = useLocale()
  const f = { ...defaultFilters(), city, districts: district ? [district] : [] }
  const { data, isLoading } = useSearch(f)
  return (
    <Stack as="section" gap="5" mt="12">
      <Flex justify="space-between" align="baseline" gap="3">
        <Heading as="h2" textStyle="h2">{t('locations.listingsIn', { place: placeName })}</Heading>
      </Flex>
      {isLoading ? <ListingGridSkeleton count={3} /> : data && data.items.length ? (
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="5">{data.items.slice(0, 6).map((it) => <ListingCard key={it.id} listing={it} />)}</SimpleGrid>
      ) : <EmptyState title={t('search.emptyTitle')} />}
      <HStack gap="3" flexWrap="wrap">
        {(['sale', 'rent', 'daily'] as const).map((d) => (
          <Button key={d} asChild variant={d === 'sale' ? 'solid' : 'outline'} colorPalette={d === 'sale' ? 'tuff' : undefined} bg={d === 'sale' ? undefined : 'bg.surface'}>
            <RouterLink to={path(`/search?deal=${d}&city=${city}${district ? `&district=${district}` : ''}`)}>{t(`dealNoun.${d}`)}</RouterLink>
          </Button>
        ))}
      </HStack>
    </Stack>
  )
}

export function CityPage() {
  const { city: slug } = useParams()
  const { t, l, path, money, num } = useLocale()
  const city = cityBySlug(slug)
  const { data } = useDistrictStats()
  if (!city) return <Container py="16"><EmptyState title={t('locations.notFound')} /></Container>
  const s = sum(data, city.slug)
  const ds = districtsOfCity(city.slug)
  const cityStats = data?.filter((x) => x.citySlug === city.slug) ?? []
  const ppm = cityStats.length ? cityStats.reduce((a, x) => a + (x.medianPpmUsd ?? 0), 0) / cityStats.length : null
  const name = l(city.name)
  return (
    <Container maxW="7xl" px={{ base: '4', md: '6' }} py={{ base: '6', md: '10' }}>
      <Seo title={`${t('nav.locations')}: ${name}`} description={l(city.intro)} jsonLd={{ '@context': 'https://schema.org', '@type': 'Place', name, address: { '@type': 'PostalAddress', addressRegion: l(city.region), addressCountry: 'AM' } }} />
      <Breadcrumb.Root size="sm" mb="5">
        <Breadcrumb.List>
          <Breadcrumb.Item><Breadcrumb.Link asChild><RouterLink to={path('/locations')}>{t('nav.locations')}</RouterLink></Breadcrumb.Link></Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item><Breadcrumb.CurrentLink>{name}</Breadcrumb.CurrentLink></Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
      <Text textStyle="eyebrow" color="accent">{l(city.region)}</Text>
      <Heading as="h1" textStyle="display" mt="2">{name}</Heading>
      <Text fontSize="lg" color="fg.muted" mt="4" maxW="60ch">{l(city.intro)}</Text>
      <Box mt="8"><StatTiles items={[[ppm ? money(ppm) : '—', t('locations.medianPpm')], [num(s.sale), t('locations.forSale')], [num(s.rent), t('locations.forRent')], [num(s.daily), t('locations.daily')]]} /></Box>
      {ds.length > 1 && (
        <Stack as="section" gap="5" mt="12">
          <Heading as="h2" textStyle="h2">{t('locations.districtsIn', { city: name })}</Heading>
          <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="4">
            {ds.map((d) => {
              const st = data?.find((x) => x.slug === d.slug)
              return (
                <LinkBox key={d.slug} p="5" bg="bg.surface" borderRadius="lg" borderWidth="1px" borderColor="border.subtle" _hover={{ boxShadow: 'md' }} transition="box-shadow .2s">
                  <LinkOverlay asChild><RouterLink to={path(`/locations/${city.slug}/${d.slug}`)}><Text fontFamily="heading" fontSize="xl" fontWeight="500">{l(d.name)}</Text></RouterLink></LinkOverlay>
                  <Text fontSize="sm" color="fg.muted" mt="2" lineClamp={2}>{l(d.intro)}</Text>
                  <HStack mt="3" justify="space-between">
                    <Text textStyle="price" fontSize="sm">{money(st?.medianPpmUsd ?? d.avgPpmUsd)} {t('price.perM2')}</Text>
                    <Text fontSize="xs" color="fg.subtle">{t('home.listingsCount', { count: st ? st.sale + st.rent + st.daily : 0 })}</Text>
                  </HStack>
                </LinkBox>
              )
            })}
          </SimpleGrid>
        </Stack>
      )}
      <LatestListings city={city.slug} placeName={name} />
    </Container>
  )
}

export function DistrictPage() {
  const { city: citySlug, district: slug } = useParams()
  const { t, l, path, money, num } = useLocale()
  const city = cityBySlug(citySlug)
  const d = districtBySlug(slug)
  const { data } = useDistrictStats()
  if (!city || !d || d.citySlug !== city.slug) return <Container py="16"><EmptyState title={t('locations.notFound')} /></Container>
  const st = data?.find((x) => x.slug === d.slug)
  const name = l(d.name)
  return (
    <Container maxW="7xl" px={{ base: '4', md: '6' }} py={{ base: '6', md: '10' }}>
      <Seo title={`${name}, ${l(city.name)}`} description={l(d.intro)} />
      <Breadcrumb.Root size="sm" mb="5">
        <Breadcrumb.List>
          <Breadcrumb.Item><Breadcrumb.Link asChild><RouterLink to={path('/locations')}>{t('nav.locations')}</RouterLink></Breadcrumb.Link></Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item><Breadcrumb.Link asChild><RouterLink to={path(`/locations/${city.slug}`)}>{l(city.name)}</RouterLink></Breadcrumb.Link></Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item><Breadcrumb.CurrentLink>{name}</Breadcrumb.CurrentLink></Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
      <Text textStyle="eyebrow" color="accent">{l(city.name)}</Text>
      <Heading as="h1" textStyle="display" mt="2">{name}</Heading>
      <HStack gap="2" mt="4" flexWrap="wrap">
        {d.traits.map((tr) => <Badge key={tr.en} variant="outline" size="md" borderRadius="full" px="3" bg="bg.surface">{l(tr)}</Badge>)}
      </HStack>
      <Box mt="6" maxW="65ch">
        <Text fontWeight="600" mb="2">{t('locations.whatsLike')}</Text>
        <Text fontSize="lg" color="fg.muted" lineHeight="1.7">{l(d.intro)}</Text>
      </Box>
      <Box mt="8">
        <StatTiles items={[
          [money(st?.medianPpmUsd ?? d.avgPpmUsd), t('locations.medianPpm')],
          [st?.medianRentUsd ? money(st.medianRentUsd) : '—', t('locations.medianRent')],
          [num(st?.sale ?? 0), t('locations.forSale')],
          [num((st?.rent ?? 0) + (st?.daily ?? 0)), t('locations.forRent')],
        ]} />
      </Box>
      <LatestListings city={city.slug} district={d.slug} placeName={name} />
    </Container>
  )
}
