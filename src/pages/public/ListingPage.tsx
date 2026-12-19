import { Box, Breadcrumb, Button, Container, Flex, Grid, Heading, HStack, IconButton, Link, SimpleGrid, Skeleton, Stack, Text } from '@chakra-ui/react'
import { lazy, Suspense } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router'
import { ArrowLeft, Box as BoxIcon, Check, Eye, MapPin, Share2 } from 'lucide-react'
import { useLocale } from '../../hooks/useLocale'
import { useListing, useSimilar } from '../../features/listings/queries'
import { Gallery } from '../../features/listings/Gallery'
import { ListingBadges } from '../../features/listings/ListingBadges'
import { PriceTag } from '../../features/listings/PriceTag'
import { CompareButton, SaveButton } from '../../features/listings/ActionButtons'
import { ContactCard, PhoneReveal, useContact } from '../../features/listings/ContactCard'
import { FloorPlan } from '../../features/listings/FloorPlan'
import { PriceHistoryChart } from '../../features/listings/PriceHistoryChart'
import { ListingCard, useListingPlace } from '../../features/listings/ListingCard'
import { sampleNearby } from '../../features/listings/nearby'
import { EmptyState } from '../../components/common/States'
import { Seo } from '../../components/common/Seo'
import { toaster } from '../../components/common/toaster'
import { cityBySlug, districtBySlug } from '../../data/locations'
import { calculateMortgage } from '../../utils/mortgage'
import { img } from '../../data/photos'
import type { Listing } from '../../types'

const MapView = lazy(() => import('../../features/map/MapView'))

function Section({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <Stack as="section" gap="4" py="8" borderTopWidth="1px" borderColor="border.subtle">
      <Heading as="h2" textStyle="h2" fontSize={{ base: 'xl', md: '2xl' }}>{title}</Heading>
      {children}
      {note && <Text fontSize="xs" color="fg.subtle">{note}</Text>}
    </Stack>
  )
}

export function ListingPage() {
  const { id = '' } = useParams()
  const { data: listing, isLoading } = useListing(id)
  const { t, path } = useLocale()

  if (isLoading)
    return (
      <Container maxW="7xl" px={{ base: '4', md: '6' }} py="6" aria-busy="true">
        <Skeleton h="5" w="40%" mb="4" />
        <Skeleton h={{ base: '260px', md: '460px' }} borderRadius="xl" />
        <Stack mt="6" gap="3" maxW="2xl"><Skeleton h="8" w="50%" /><Skeleton h="5" w="80%" /><Skeleton h="5" w="60%" /></Stack>
      </Container>
    )
  if (!listing)
    return (
      <Container maxW="3xl" py="16" px="4">
        <Seo title={t('listing.notFound')} noindex />
        <EmptyState title={t('listing.notFound')} text={t('listing.notFoundText')} action={<Button asChild colorPalette="tuff"><RouterLink to={path('/search')}>{t('saved.browse')}</RouterLink></Button>} />
      </Container>
    )
  return <ListingDetail listing={listing} />
}

function ListingDetail({ listing }: { listing: Listing }) {
  const { t, l, path, num, date, money, lang } = useLocale()
  const navigate = useNavigate()
  const place = useListingPlace(listing)
  const contact = useContact(listing)
  const { data: similar } = useSimilar(listing)
  const district = districtBySlug(listing.districtSlug)
  const city = cityBySlug(listing.citySlug)
  const title = l(listing.title)
  const isLiving = listing.type === 'apartment' || listing.type === 'house'
  const mortgage = listing.deal === 'sale' ? calculateMortgage({ price: listing.priceUsd, downPayment: listing.priceUsd * 0.2, annualRatePct: 12, years: 20 }) : null

  const facts: [string, string][] = [
    listing.type !== 'land' ? [t('listing.area'), `${num(listing.areaM2)} ${t('units.m2')}`] : null,
    listing.landM2 ? [t('listing.land'), `${num(listing.landM2)} ${t('units.m2')}`] : null,
    listing.rooms && listing.type !== 'commercial' ? [t('listing.rooms'), String(listing.rooms)] : null,
    isLiving ? [t('listing.bedrooms'), String(listing.bedrooms)] : null,
    isLiving ? [t('listing.bathrooms'), String(listing.bathrooms)] : null,
    listing.floor !== undefined && listing.floorsTotal ? [t('listing.floor'), t('units.floor', { floor: listing.floor, total: listing.floorsTotal })] : null,
    listing.buildingType ? [t('listing.building'), t(`building.${listing.buildingType}`)] : null,
    listing.yearBuilt ? [t('listing.year'), String(listing.yearBuilt)] : null,
    listing.ceilingHeight ? [t('listing.ceiling'), `${listing.ceilingHeight} m`] : null,
    listing.type !== 'land' ? [t('listing.condition'), t(`condition.${listing.condition}`)] : null,
  ].filter((x): x is [string, string] => !!x)

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title, url })
      else {
        await navigator.clipboard.writeText(url)
        toaster.create({ title: t('search.copied') })
      }
    } catch {
      /* user cancelled */
    }
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': listing.deal === 'sale' ? 'RealEstateListing' : 'Offer',
    name: title,
    description: l(listing.description),
    image: listing.photos.slice(0, 3).map((p) => img(p, 1200)),
    datePosted: listing.createdAt,
    offers: { '@type': 'Offer', price: listing.priceUsd, priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
    address: { '@type': 'PostalAddress', addressLocality: l(city?.name), addressRegion: l(city?.region), addressCountry: 'AM' },
    floorSize: { '@type': 'QuantitativeValue', value: listing.areaM2, unitCode: 'MTK' },
    numberOfRooms: listing.rooms || undefined,
  }

  return (
    <>
      <Seo title={`${title} — ${place}`} description={l(listing.description).slice(0, 155)} image={img(listing.photos[0], 1200, 630)} jsonLd={jsonLd} />
      <Container maxW="7xl" px={{ base: '4', md: '6' }} pt={{ base: '3', md: '5' }} pb={{ base: '28', lg: '10' }}>
        <Flex justify="space-between" align="center" mb="4" gap="3">
          <Breadcrumb.Root size="sm" display={{ base: 'none', md: 'block' }}>
            <Breadcrumb.List>
              <Breadcrumb.Item><Breadcrumb.Link asChild><RouterLink to={path('/')}>{t('nav.home')}</RouterLink></Breadcrumb.Link></Breadcrumb.Item>
              <Breadcrumb.Separator />
              <Breadcrumb.Item><Breadcrumb.Link asChild><RouterLink to={path(`/search?deal=${listing.deal}`)}>{t(`dealNoun.${listing.deal}`)}</RouterLink></Breadcrumb.Link></Breadcrumb.Item>
              <Breadcrumb.Separator />
              <Breadcrumb.Item><Breadcrumb.Link asChild><RouterLink to={path(`/locations/${listing.citySlug}`)}>{l(city?.name)}</RouterLink></Breadcrumb.Link></Breadcrumb.Item>
              {district && listing.citySlug === 'yerevan' && (
                <>
                  <Breadcrumb.Separator />
                  <Breadcrumb.Item><Breadcrumb.Link asChild><RouterLink to={path(`/locations/${listing.citySlug}/${listing.districtSlug}`)}>{l(district.name)}</RouterLink></Breadcrumb.Link></Breadcrumb.Item>
                </>
              )}
            </Breadcrumb.List>
          </Breadcrumb.Root>
          <IconButton variant="ghost" size="sm" aria-label={t('listing.back')} display={{ base: 'inline-flex', md: 'none' }} onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(path('/search')))}>
            <ArrowLeft size={18} />
          </IconButton>
          <HStack gap="2">
            <IconButton variant="ghost" size="sm" aria-label={t('listing.share')} onClick={share}><Share2 size={17} /></IconButton>
            <Box display={{ base: 'none', md: 'block' }}><CompareButton id={listing.id} /></Box>
            <Box display={{ base: 'none', sm: 'block' }}><SaveButton id={listing.id} variant="full" /></Box>
            <Box display={{ base: 'block', sm: 'none' }}><SaveButton id={listing.id} /></Box>
          </HStack>
        </Flex>

        <Gallery photos={listing.photos} alt={title} />

        <Grid templateColumns={{ base: '1fr', lg: 'minmax(0, 1fr) 360px' }} gap={{ base: '0', lg: '12' }} mt={{ base: '5', md: '8' }}>
          <Box minW="0">
            {/* Key facts first: price, location, rooms, area, floor */}
            <Stack gap="3" pb="8">
              <ListingBadges listing={listing} max={5} />
              <PriceTag listing={listing} size="lg" showPpm />
              <Heading as="h1" fontFamily="body" fontWeight="600" fontSize={{ base: 'lg', md: 'xl' }} lineHeight="1.35">{title}</Heading>
              <HStack gap="1.5" color="fg.muted">
                <MapPin size={16} style={{ flexShrink: 0 }} />
                <Text>{place}</Text>
              </HStack>
              <SimpleGrid columns={{ base: 2, sm: 3, md: 4 }} gap="0" mt="3" borderWidth="1px" borderColor="border.subtle" borderRadius="lg" overflow="hidden" bg="bg.surface">
                {facts.slice(0, 8).map(([k, v]) => (
                  <Box key={k} p="3" borderRightWidth="1px" borderBottomWidth="1px" borderColor="border.subtle" mr="-1px" mb="-1px">
                    <Text fontSize="xs" color="fg.subtle">{k}</Text>
                    <Text fontWeight="600" fontSize="sm">{v}</Text>
                  </Box>
                ))}
              </SimpleGrid>
              <HStack gap="4" fontSize="xs" color="fg.subtle" flexWrap="wrap" mt="1">
                <Text>{t('listing.id', { id: listing.id })}</Text>
                <Text>{t('listing.published', { date: date(listing.createdAt) })}</Text>
                <HStack gap="1"><Eye size={13} /><Text>{t('listing.views', { count: listing.views })}</Text></HStack>
              </HStack>
            </Stack>

            <Section title={t('listing.description')}>
              <Text whiteSpace="pre-line" lineHeight="1.7" maxW="65ch" lang={lang}>{l(listing.description)}</Text>
              {listing.tourUrl && (
                <Button asChild variant="outline" alignSelf="flex-start">
                  <a href={listing.tourUrl} target="_blank" rel="noopener noreferrer"><BoxIcon size={16} />{t('listing.tour')}</a>
                </Button>
              )}
            </Section>

            {listing.amenities.length > 0 && (
              <Section title={t('listing.features')}>
                <SimpleGrid columns={{ base: 1, sm: 2, md: 3 }} gap="3">
                  {listing.amenities.map((a) => (
                    <HStack key={a} gap="2"><Check size={16} color="var(--chakra-colors-pine-600)" /><Text fontSize="sm">{t(`amenity.${a}`)}</Text></HStack>
                  ))}
                </SimpleGrid>
              </Section>
            )}

            {listing.floorPlan && (
              <Section title={t('listing.floorPlan')} note={t('listing.floorPlanNote')}>
                <Box maxW="lg" bg="bg.surface" p="4" borderRadius="lg" borderWidth="1px" borderColor="border.subtle">
                  <FloorPlan template={listing.floorPlan} area={listing.areaM2} />
                </Box>
              </Section>
            )}

            <Section title={t('listing.location')} note={listing.showExactAddress ? t('listing.exactNote') : t('listing.approxNote')}>
              <Box h={{ base: '260px', md: '340px' }} borderRadius="lg" overflow="hidden" bg="bg.muted">
                <Suspense fallback={<Skeleton h="100%" />}>
                  <MapView
                    ariaLabel={t('listing.location')}
                    points={[]}
                    currency="USD"
                    center={listing.showExactAddress ? listing.location : listing.approxLocation}
                    zoom={15}
                    single={{ point: listing.showExactAddress ? listing.location : listing.approxLocation, exact: listing.showExactAddress }}
                  />
                </Suspense>
              </Box>
              <Stack gap="2" mt="2">
                <Text fontWeight="600" fontSize="sm">{t('listing.nearby')}</Text>
                <SimpleGrid columns={{ base: 1, sm: 2, md: 3 }} gap="2">
                  {sampleNearby(listing.id, listing.citySlug).map((n) => (
                    <Flex key={n.kind} justify="space-between" fontSize="sm" py="1.5" borderBottomWidth="1px" borderColor="border.subtle" gap="3">
                      <Text>{t(`nearby.${n.kind}`)}</Text>
                      <Text color="fg.muted" whiteSpace="nowrap">{t('nearby.minWalk', { min: n.minutes })}</Text>
                    </Flex>
                  ))}
                </SimpleGrid>
                <Text fontSize="xs" color="fg.subtle">{t('listing.nearbyNote')}</Text>
              </Stack>
            </Section>

            <Section title={t('listing.priceHistory')}>
              {listing.priceHistory.length > 1 ? (
                <Box bg="bg.surface" p="4" borderRadius="lg" borderWidth="1px" borderColor="border.subtle">
                  <PriceHistoryChart points={listing.priceHistory} />
                </Box>
              ) : (
                <Text color="fg.muted">{t('listing.noHistory')}</Text>
              )}
            </Section>

            {mortgage && (
              <Section title={t('listing.monthly')}>
                <Flex direction={{ base: 'column', sm: 'row' }} gap="4" justify="space-between" align={{ sm: 'center' }} bg="accent.subtle" p="5" borderRadius="lg">
                  <Box>
                    <Text textStyle="price" fontSize="2xl">{t('listing.monthlyValue', { value: money(mortgage.monthly) })}</Text>
                    <Text fontSize="sm" color="fg.muted">{t('listing.monthlyNote')}</Text>
                  </Box>
                  <Button asChild variant="outline" bg="bg.surface">
                    <RouterLink to={path(`/mortgage?price=${listing.priceUsd}`)}>{t('listing.openCalculator')}</RouterLink>
                  </Button>
                </Flex>
              </Section>
            )}
          </Box>

          {/* Desktop contact sidebar */}
          <Box display={{ base: 'none', lg: 'block' }}>
            <Box position="sticky" top="88px"><ContactCard listing={listing} /></Box>
          </Box>
        </Grid>

        {similar && similar.length > 0 && (
          <Stack as="section" gap="5" pt="10" borderTopWidth="1px" borderColor="border.subtle" mt="4">
            <Heading as="h2" textStyle="h2">{t('listing.similar')}</Heading>
            <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="5">
              {similar.map((s) => <ListingCard key={s.id} listing={s} />)}
            </SimpleGrid>
          </Stack>
        )}
        <Box mt="6"><Link asChild fontSize="sm" color="accent"><RouterLink to={path(`/search?deal=${listing.deal}&city=${listing.citySlug}`)}>{t('locations.seeAll', { place: l(city?.name) })}</RouterLink></Link></Box>
      </Container>

      {/* Mobile sticky contact bar */}
      <Box display={{ base: 'block', lg: 'none' }} position="fixed" bottom="0" left="0" right="0" zIndex="docked" bg="bg.surface" borderTopWidth="1px" borderColor="border.default" px="4" py="3" pb="calc(12px + env(safe-area-inset-bottom))" boxShadow="0 -4px 16px rgba(27,25,23,.08)">
        <HStack gap="3">
          <Box minW="0" flex="0 1 auto" maxW="40%">
            <Text fontSize="sm" fontWeight="600" truncate>{contact.name}</Text>
            <Text fontSize="xs" color="fg.muted" truncate>{contact.role}</Text>
          </Box>
          {contact.phone && <PhoneReveal phone={contact.phone} compact />}
        </HStack>
      </Box>
    </>
  )
}
