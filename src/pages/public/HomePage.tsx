import { Box, Button, Container, Flex, Grid, Heading, HStack, Input, Link, LinkBox, LinkOverlay, NativeSelect, SegmentGroup, SimpleGrid, Stack, Text } from '@chakra-ui/react'
import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import { ArrowRight, BadgeCheck, CalendarClock, Calculator, Search, ShieldCheck } from 'lucide-react'
import { useLocale } from '../../hooks/useLocale'
import { useDistrictStats, useFeatured, useSearch } from '../../features/listings/queries'
import { ListingCard } from '../../features/listings/ListingCard'
import { ListingGridSkeleton } from '../../components/common/ListingSkeleton'
import { SafeImage } from '../../components/common/SafeImage'
import { Seo } from '../../components/common/Seo'
import { cities, districtsOfCity } from '../../data/locations'
import { heroPhoto, houseExteriors, apartmentInteriors } from '../../data/photos'
import { defaultFilters, PROPERTY_TYPES } from '../../features/search/filters'
import type { DealType } from '../../types'

const cityPhotos: Record<string, string> = {
  gyumri: houseExteriors[9],
  vanadzor: houseExteriors[12],
  dilijan: houseExteriors[11],
  tsaghkadzor: houseExteriors[13],
}

function SectionHeader({ title, sub, link }: { title: string; sub?: string; link?: { to: string; label: string } }) {
  return (
    <Flex justify="space-between" align="flex-end" gap="4" mb={{ base: '5', md: '8' }}>
      <Box>
        <Heading as="h2" textStyle="h2">{title}</Heading>
        {sub && <Text color="fg.muted" mt="2" maxW="2xl">{sub}</Text>}
      </Box>
      {link && (
        <Link asChild color="accent" fontWeight="500" whiteSpace="nowrap" display={{ base: 'none', sm: 'inline-flex' }}>
          <RouterLink to={link.to}>{link.label} <ArrowRight size={16} /></RouterLink>
        </Link>
      )}
    </Flex>
  )
}

function HeroSearch() {
  const { t, l, path } = useLocale()
  const navigate = useNavigate()
  const [deal, setDeal] = useState<DealType>('sale')
  const [city, setCity] = useState('yerevan')
  const [type, setType] = useState('')
  const [q, setQ] = useState('')
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const sp = new URLSearchParams({ deal })
    if (city) sp.set('city', city)
    if (type) sp.set('type', type)
    if (q.trim()) sp.set('q', q.trim())
    navigate(path(`/search?${sp.toString()}`))
  }
  return (
    <Box as="form" onSubmit={submit} role="search" bg="bg.surface" borderRadius="xl" boxShadow="lg" p={{ base: '4', md: '5' }} borderWidth="1px" borderColor="border.subtle">
      <SegmentGroup.Root size="sm" value={deal} onValueChange={(e) => e.value && setDeal(e.value as DealType)} mb="4" bg="bg.muted">
        <SegmentGroup.Indicator bg="bg.surface" boxShadow="sm" />
        <SegmentGroup.Items items={(['sale', 'rent', 'daily'] as DealType[]).map((d) => ({ value: d, label: t(`deal.${d}`) }))} />
      </SegmentGroup.Root>
      <Grid templateColumns={{ base: '1fr 1fr', md: '1fr 1fr 1.6fr auto' }} gap="2">
        <NativeSelect.Root>
          <NativeSelect.Field aria-label={t('search.city')} value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">{t('home.allCities')}</option>
            {cities.map((c) => <option key={c.slug} value={c.slug}>{l(c.name)}</option>)}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
        <NativeSelect.Root>
          <NativeSelect.Field aria-label={t('search.propertyType')} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">{t('home.allTypes')}</option>
            {PROPERTY_TYPES.map((p) => <option key={p} value={p}>{t(`type.${p}`)}</option>)}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
        <Input gridColumn={{ base: 'span 2', md: 'auto' }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('home.searchPlaceholder')} aria-label={t('search.keyword')} maxLength={80} />
        <Button type="submit" colorPalette="tuff" gridColumn={{ base: 'span 2', md: 'auto' }} px="6">
          <Search size={17} />
          {t('home.searchButton')}
        </Button>
      </Grid>
    </Box>
  )
}

export function HomePage() {
  const { t, l, path, money, num } = useLocale()
  const featured = useFeatured()
  const stats = useDistrictStats()
  const yerevanAll = useSearch({ ...defaultFilters(), city: 'yerevan' })
  const yDistricts = districtsOfCity('yerevan')
  const statOf = (slug: string) => stats.data?.find((s) => s.slug === slug)
  const yStats = stats.data?.filter((s) => s.citySlug === 'yerevan') ?? []
  const medianPpm = yStats.length ? yStats.reduce((s, x) => s + (x.medianPpmUsd ?? 0) * x.sale, 0) / Math.max(1, yStats.reduce((s, x) => s + x.sale, 0)) : null
  const rents = yStats.map((s) => s.medianRentUsd).filter((x): x is number => !!x).sort((a, b) => a - b)
  const medianRent = rents.length ? rents[Math.floor(rents.length / 2)] : null
  const activeTotal = stats.data?.reduce((s, x) => s + x.sale + x.rent + x.daily, 0)

  return (
    <>
      <Seo
        title={t('brand.tagline')}
        description={t('home.subtitle')}
        jsonLd={{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Tunik', potentialAction: { '@type': 'SearchAction', target: `/search?q={query}`, 'query-input': 'required name=query' } }}
      />

      {/* Hero */}
      <Box position="relative" overflow="hidden">
        <Container maxW="7xl" px={{ base: '4', md: '6' }} pt={{ base: '8', md: '14' }} pb={{ base: '10', md: '16' }}>
          <Grid templateColumns={{ base: '1fr', lg: '1.05fr 0.95fr' }} gap={{ base: '8', lg: '14' }} alignItems="center">
            <Stack gap="6" position="relative" zIndex="1">
              <Text textStyle="eyebrow" color="accent">{t('home.eyebrow')}</Text>
              <Heading as="h1" textStyle="display" maxW="14ch">{t('home.title')}</Heading>
              <Text fontSize={{ base: 'md', md: 'lg' }} color="fg.muted" maxW="52ch">{t('home.subtitle')}</Text>
              <HeroSearch />
              <HStack gap={{ base: '4', md: '6' }} color="fg.muted" fontSize="sm" flexWrap="wrap">
                <HStack gap="1.5"><ShieldCheck size={16} color="var(--chakra-colors-pine-600)" />{t('home.trust1Title')}</HStack>
                <HStack gap="1.5"><BadgeCheck size={16} color="var(--chakra-colors-pine-600)" />{t('home.trust2Title')}</HStack>
              </HStack>
            </Stack>
            <Box position="relative" display={{ base: 'none', lg: 'block' }}>
              <SafeImage src={heroPhoto} alt="" width={720} height={820} eager borderRadius="xl" aspectRatio={720 / 820} sizes="45vw" />
              <SafeImage src={apartmentInteriors[13]} alt="" width={260} height={200} position="absolute" bottom="-6" left="-10" borderRadius="lg" boxShadow="lg" w="44%" aspectRatio={1.3} borderWidth="6px" borderColor="bg.canvas" />
              {activeTotal !== undefined && (
                <Box position="absolute" top="6" right="-4" bg="bg.surface" borderRadius="lg" boxShadow="lg" px="5" py="4">
                  <Text textStyle="price" fontSize="2xl">{num(activeTotal)}</Text>
                  <Text fontSize="sm" color="fg.muted">{t('home.activeListings')}</Text>
                </Box>
              )}
            </Box>
          </Grid>
        </Container>
      </Box>

      {/* Featured */}
      <Container as="section" maxW="7xl" px={{ base: '4', md: '6' }} py={{ base: '10', md: '14' }}>
        <SectionHeader title={t('home.featured')} sub={t('home.featuredSub')} link={{ to: path('/search?deal=sale'), label: t('home.viewAll') }} />
        {featured.isLoading ? (
          <ListingGridSkeleton count={4} columns={{ base: 1, sm: 2, lg: 4 }} />
        ) : (
          <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="5">
            {featured.data?.map((it) => <ListingCard key={it.id} listing={it} />)}
          </SimpleGrid>
        )}
      </Container>

      {/* Districts */}
      <Box as="section" bg="bg.surface" borderYWidth="1px" borderColor="border.subtle">
        <Container maxW="7xl" px={{ base: '4', md: '6' }} py={{ base: '12', md: '16' }}>
          <SectionHeader title={t('home.byDistrict')} sub={t('home.byDistrictSub')} link={{ to: path('/locations/yerevan'), label: t('home.viewAll') }} />
          <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} gap="0" borderTopWidth="1px" borderLeftWidth={{ sm: '1px' }} borderColor="border.subtle">
            {yDistricts.map((d) => {
              const s = statOf(d.slug)
              return (
                <LinkBox key={d.slug} p="5" borderBottomWidth="1px" borderRightWidth={{ sm: '1px' }} borderColor="border.subtle" transition="background .2s" _hover={{ bg: 'bg.canvas' }} role="group">
                  <Flex justify="space-between" align="baseline" gap="2">
                    <LinkOverlay asChild>
                      <RouterLink to={path(`/locations/yerevan/${d.slug}`)}>
                        <Text fontFamily="heading" fontSize="xl" fontWeight="500" _groupHover={{ color: 'accent' }}>{l(d.name)}</Text>
                      </RouterLink>
                    </LinkOverlay>
                    <ArrowRight size={16} color="var(--chakra-colors-fg-subtle)" />
                  </Flex>
                  <Text textStyle="price" fontSize="md" mt="2">{money(s?.medianPpmUsd ?? d.avgPpmUsd)}<Text as="span" color="fg.muted" fontWeight="400" fontSize="sm"> {t('price.perM2')}</Text></Text>
                  <Text fontSize="sm" color="fg.muted" mt="1">{l(d.traits[0])}{d.traits[1] ? ` · ${l(d.traits[1])}` : ''}</Text>
                  <Text fontSize="xs" color="fg.subtle" mt="2">{t('home.listingsCount', { count: s ? s.sale + s.rent + s.daily : 0 })}</Text>
                </LinkBox>
              )
            })}
          </SimpleGrid>
        </Container>
      </Box>

      {/* Market snapshot */}
      <Container as="section" maxW="7xl" px={{ base: '4', md: '6' }} py={{ base: '12', md: '16' }}>
        <Grid templateColumns={{ base: '1fr', md: '1fr 2fr' }} gap={{ base: '6', md: '10' }} alignItems="center">
          <Box>
            <Heading as="h2" textStyle="h2">{t('home.marketTitle')}</Heading>
            <Text color="fg.muted" mt="2">{t('home.marketSub')}</Text>
            <Button asChild variant="outline" mt="5"><RouterLink to={path('/market')}>{t('home.seeMarket')}<ArrowRight size={16} /></RouterLink></Button>
          </Box>
          <SimpleGrid columns={{ base: 1, sm: 3 }} gap="4">
            {[
              [medianPpm ? money(medianPpm) : '—', t('home.medianSale')],
              [medianRent ? money(medianRent) : '—', t('home.medianRent')],
              [yerevanAll.data ? num(yerevanAll.data.total) : '—', `${t('home.activeListings')} · ${t('deal.sale')}`],
            ].map(([v, label]) => (
              <Box key={label} p="5" bg="bg.surface" borderRadius="lg" borderWidth="1px" borderColor="border.subtle">
                <Text textStyle="price" fontSize={{ base: '2xl', md: '3xl' }}>{v}</Text>
                <Text fontSize="sm" color="fg.muted" mt="1">{label}</Text>
              </Box>
            ))}
          </SimpleGrid>
        </Grid>
      </Container>

      {/* Regions */}
      <Container as="section" maxW="7xl" px={{ base: '4', md: '6' }} pb={{ base: '12', md: '16' }}>
        <SectionHeader title={t('home.regions')} sub={t('home.regionsSub')} />
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="5">
          {cities.filter((c) => c.slug !== 'yerevan').map((c) => (
            <LinkBox key={c.slug} as="article" role="group" borderRadius="lg" overflow="hidden" position="relative" aspectRatio={{ base: 1.6, lg: 0.85 }}>
              <SafeImage src={cityPhotos[c.slug]} alt="" width={420} height={500} h="100%" css={{ '& img': { transition: 'transform .6s ease' } }} _groupHover={{ '& img': { transform: 'scale(1.04)' } }} />
              <Box position="absolute" inset="0" bgGradient="to-t" gradientFrom="blackAlpha.800" gradientVia="blackAlpha.200" gradientTo="transparent" />
              <Stack position="absolute" bottom="0" p="5" color="white" gap="1">
                <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.08em" opacity="0.85">{l(c.region)}</Text>
                <LinkOverlay asChild><RouterLink to={path(`/locations/${c.slug}`)}><Text fontFamily="heading" fontSize="2xl" fontWeight="500">{l(c.name)}</Text></RouterLink></LinkOverlay>
                <Text fontSize="sm" opacity="0.9" lineClamp={2}>{l(c.intro)}</Text>
              </Stack>
            </LinkBox>
          ))}
        </SimpleGrid>
      </Container>

      {/* Trust */}
      <Box as="section" bg="bg.inverted" color="fg.inverted">
        <Container maxW="7xl" px={{ base: '4', md: '6' }} py={{ base: '12', md: '16' }}>
          <Heading as="h2" textStyle="h2" mb="10" maxW="20ch">{t('home.trustTitle')}</Heading>
          <SimpleGrid columns={{ base: 1, md: 3 }} gap={{ base: '8', md: '10' }}>
            {[
              [<ShieldCheck key="a" size={26} />, t('home.trust1Title'), t('home.trust1Text')],
              [<BadgeCheck key="b" size={26} />, t('home.trust2Title'), t('home.trust2Text')],
              [<CalendarClock key="c" size={26} />, t('home.trust3Title'), t('home.trust3Text')],
            ].map(([icon, title, text], i) => (
              <Stack key={i} gap="3" borderTopWidth="1px" borderColor="ink.700" pt="5">
                <Box color="tuff.300">{icon}</Box>
                <Text fontWeight="600" fontSize="lg">{title}</Text>
                <Text color="ink.300" fontSize="sm" lineHeight="1.7">{text}</Text>
              </Stack>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* Owners + mortgage */}
      <Container as="section" maxW="7xl" px={{ base: '4', md: '6' }} pt={{ base: '12', md: '16' }}>
        <Grid templateColumns={{ base: 'minmax(0, 1fr)', md: 'minmax(0, 1.5fr) minmax(0, 1fr)' }} gap="5">
          <Stack bg="accent.subtle" borderRadius="xl" p={{ base: '6', md: '10' }} gap="4" borderWidth="1px" borderColor="tuff.100">
            <Heading as="h2" textStyle="h2">{t('home.ownersTitle')}</Heading>
            <Text color="fg.muted" maxW="48ch">{t('home.ownersText')}</Text>
            <HStack gap="3" flexWrap="wrap" pt="2">
              <Button asChild colorPalette="tuff" whiteSpace="normal" h="auto" minH="10" py="2"><RouterLink to={path('/sell')}>{t('home.ownersCta')}</RouterLink></Button>
              <Button asChild variant="outline" bg="bg.surface" whiteSpace="normal" h="auto" minH="10" py="2"><RouterLink to={path('/pricing')}>{t('home.agenciesCta')}</RouterLink></Button>
            </HStack>
          </Stack>
          <Stack bg="bg.surface" borderRadius="xl" p={{ base: '6', md: '10' }} gap="4" borderWidth="1px" borderColor="border.subtle">
            <Box color="accent"><Calculator size={28} /></Box>
            <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="xl">{t('home.mortgageTitle')}</Heading>
            <Text color="fg.muted" fontSize="sm">{t('home.mortgageText')}</Text>
            <Button asChild variant="outline" alignSelf="flex-start" whiteSpace="normal" h="auto" minH="10" py="2"><RouterLink to={path('/mortgage')}>{t('home.mortgageCta')}</RouterLink></Button>
          </Stack>
        </Grid>
      </Container>
    </>
  )
}
