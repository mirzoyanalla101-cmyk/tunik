import { Avatar, Box, Breadcrumb, Container, Flex, Grid, Heading, HStack, LinkBox, LinkOverlay, SimpleGrid, Skeleton, Stack, Text } from '@chakra-ui/react'
import { Link as RouterLink, useParams } from 'react-router'
import { BadgeCheck, Mail, MapPin, Star } from 'lucide-react'
import { useLocale } from '../../hooks/useLocale'
import { useAgencies, useAgency, useAgent } from '../../features/listings/queries'
import { ListingCard } from '../../features/listings/ListingCard'
import { PhoneReveal } from '../../features/listings/ContactCard'
import { EmptyState } from '../../components/common/States'
import { Seo } from '../../components/common/Seo'
import type { Agency } from '../../types'

function AgencyLogo({ agency, size = 'lg' }: { agency: Agency; size?: 'md' | 'lg' | 'xl' | '2xl' }) {
  return (
    <Avatar.Root size={size} shape="rounded" bg={agency.logoColor} color="white">
      <Avatar.Fallback name={agency.name} />
    </Avatar.Root>
  )
}

function Rating({ value, count }: { value: number; count: number }) {
  const { t } = useLocale()
  return (
    <HStack gap="1" fontSize="sm">
      <Star size={14} fill="#B7791F" color="#B7791F" />
      <Text fontWeight="600">{value.toFixed(1)}</Text>
      <Text color="fg.muted">· {t('agencies.reviews', { count })}</Text>
    </HStack>
  )
}

export function AgenciesPage() {
  const { t, l, path } = useLocale()
  const { data, isLoading } = useAgencies()
  return (
    <Container maxW="7xl" px={{ base: '4', md: '6' }} py={{ base: '8', md: '12' }}>
      <Seo title={t('agencies.title')} description={t('agencies.subtitle')} />
      <Heading as="h1" textStyle="h1">{t('agencies.title')}</Heading>
      <Text color="fg.muted" mt="2" mb="8" maxW="2xl">{t('agencies.subtitle')}</Text>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        {isLoading && Array.from({ length: 4 }, (_, i) => <Skeleton key={i} h="40" borderRadius="lg" />)}
        {data?.map((a) => (
          <LinkBox key={a.slug} as="article" p="5" bg="bg.surface" borderRadius="lg" borderWidth="1px" borderColor="border.subtle" _hover={{ boxShadow: 'md' }} transition="box-shadow .2s">
            <HStack gap="4" align="flex-start">
              <AgencyLogo agency={a} />
              <Stack gap="1" flex="1" minW="0">
                <HStack gap="1.5">
                  <LinkOverlay asChild><RouterLink to={path(`/agencies/${a.slug}`)}><Text fontWeight="600" fontSize="lg">{a.name}</Text></RouterLink></LinkOverlay>
                  {a.verified && <BadgeCheck size={17} color="var(--chakra-colors-status-verified)" aria-label={t('badge.verified')} />}
                </HStack>
                <Rating value={a.rating} count={a.reviewCount} />
                <Text fontSize="sm" color="fg.muted" lineClamp={2}>{l(a.about)}</Text>
                <HStack gap="4" fontSize="xs" color="fg.subtle" mt="1" flexWrap="wrap">
                  <Text>{t('agencies.activeListings', { count: a.activeListings })}</Text>
                  <Text>{t('agencies.since', { year: a.founded })}</Text>
                  <Text>{l(a.address)}</Text>
                </HStack>
              </Stack>
            </HStack>
          </LinkBox>
        ))}
      </SimpleGrid>
    </Container>
  )
}

export function AgencyPage() {
  const { slug = '' } = useParams()
  const { t, l, path } = useLocale()
  const { data, isLoading } = useAgency(slug)
  if (isLoading) return <Container maxW="7xl" py="10"><Skeleton h="40" borderRadius="lg" /></Container>
  if (!data) return <Container py="16"><EmptyState title={t('agencies.notFound')} /></Container>
  const { agency, agents, listings } = data
  return (
    <Container maxW="7xl" px={{ base: '4', md: '6' }} py={{ base: '6', md: '10' }}>
      <Seo title={agency.name} description={l(agency.about)} jsonLd={{ '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: agency.name, telephone: agency.phone, address: l(agency.address), aggregateRating: { '@type': 'AggregateRating', ratingValue: agency.rating, reviewCount: agency.reviewCount } }} />
      <Breadcrumb.Root size="sm" mb="5"><Breadcrumb.List>
        <Breadcrumb.Item><Breadcrumb.Link asChild><RouterLink to={path('/agencies')}>{t('nav.agencies')}</RouterLink></Breadcrumb.Link></Breadcrumb.Item>
        <Breadcrumb.Separator /><Breadcrumb.Item><Breadcrumb.CurrentLink>{agency.name}</Breadcrumb.CurrentLink></Breadcrumb.Item>
      </Breadcrumb.List></Breadcrumb.Root>
      <Grid templateColumns={{ base: '1fr', lg: '1fr 340px' }} gap="10">
        <Box minW="0">
          <HStack gap="5" align="center">
            <AgencyLogo agency={agency} size="2xl" />
            <Box>
              <HStack gap="2"><Heading as="h1" textStyle="h1">{agency.name}</Heading>{agency.verified && <BadgeCheck size={22} color="var(--chakra-colors-status-verified)" aria-label={t('badge.verified')} />}</HStack>
              <HStack gap="4" mt="1" flexWrap="wrap"><Rating value={agency.rating} count={agency.reviewCount} /><Text fontSize="sm" color="fg.muted">{t('agencies.since', { year: agency.founded })}</Text></HStack>
            </Box>
          </HStack>
          <Stack as="section" mt="8" gap="2"><Heading as="h2" textStyle="h3">{t('agencies.about')}</Heading><Text color="fg.muted" lineHeight="1.7" maxW="65ch">{l(agency.about)}</Text></Stack>
          <Stack as="section" mt="8" gap="4">
            <Heading as="h2" textStyle="h3">{t('agencies.team')}</Heading>
            <SimpleGrid columns={{ base: 1, sm: 2, md: 3 }} gap="3">
              {agents.map((a) => (
                <LinkBox key={a.id} p="4" bg="bg.surface" borderRadius="lg" borderWidth="1px" borderColor="border.subtle" _hover={{ boxShadow: 'sm' }}>
                  <HStack gap="3">
                    <Avatar.Root size="md" bg="ink.200" color="ink.800"><Avatar.Fallback name={l(a.name)} /></Avatar.Root>
                    <Box minW="0">
                      <LinkOverlay asChild><RouterLink to={path(`/agents/${a.slug}`)}><Text fontWeight="600" truncate>{l(a.name)}</Text></RouterLink></LinkOverlay>
                      <Text fontSize="xs" color="fg.muted">{t('agencies.yearsActive', { count: a.yearsActive })}</Text>
                    </Box>
                  </HStack>
                </LinkBox>
              ))}
            </SimpleGrid>
          </Stack>
          <Stack as="section" mt="8" gap="2"><Heading as="h2" textStyle="h3">{t('agencies.reviews', { count: agency.reviewCount })}</Heading><Text fontSize="sm" color="fg.muted">{t('agencies.reviewsSoon')}</Text></Stack>
        </Box>
        <Box>
          <Stack position="sticky" top="88px" gap="3" p="5" bg="bg.surface" borderRadius="xl" borderWidth="1px" borderColor="border.subtle">
            <Text fontWeight="600">{t('agencies.contact')}</Text>
            <HStack gap="2" fontSize="sm" color="fg.muted"><MapPin size={15} />{l(agency.address)}</HStack>
            <HStack gap="2" fontSize="sm" color="fg.muted"><Mail size={15} /><a href={`mailto:${agency.email}`}>{agency.email}</a></HStack>
            <PhoneReveal phone={agency.phone} compact />
          </Stack>
        </Box>
      </Grid>
      <Stack as="section" gap="5" mt="12">
        <Heading as="h2" textStyle="h2">{t('agencies.listings')} · {listings.length}</Heading>
        {listings.length ? <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="5">{listings.slice(0, 9).map((it) => <ListingCard key={it.id} listing={it} />)}</SimpleGrid> : <EmptyState title={t('search.emptyTitle')} />}
      </Stack>
    </Container>
  )
}

export function AgentPage() {
  const { slug = '' } = useParams()
  const { t, l, path } = useLocale()
  const { data, isLoading } = useAgent(slug)
  if (isLoading) return <Container maxW="7xl" py="10"><Skeleton h="40" borderRadius="lg" /></Container>
  if (!data) return <Container py="16"><EmptyState title={t('agencies.notFound')} /></Container>
  const { agent, agency, listings } = data
  const name = l(agent.name)
  return (
    <Container maxW="7xl" px={{ base: '4', md: '6' }} py={{ base: '6', md: '10' }}>
      <Seo title={name} description={agency ? t('listing.agentAt', { agency: agency.name }) : t('agencies.independent')} />
      <Flex direction={{ base: 'column', md: 'row' }} gap="6" align={{ md: 'center' }} justify="space-between" p={{ base: '5', md: '8' }} bg="bg.surface" borderRadius="xl" borderWidth="1px" borderColor="border.subtle">
        <HStack gap="5">
          <Avatar.Root size="2xl" bg="ink.200" color="ink.800"><Avatar.Fallback name={name} /></Avatar.Root>
          <Box>
            <HStack gap="2"><Heading as="h1" textStyle="h1" fontSize={{ base: '2xl', md: '3xl' }}>{name}</Heading>{agent.verified && <BadgeCheck size={20} color="var(--chakra-colors-status-verified)" aria-label={t('badge.verified')} />}</HStack>
            {agency ? (
              <Text color="fg.muted">{t('agencies.agent')} · <RouterLink to={path(`/agencies/${agency.slug}`)} style={{ color: 'var(--chakra-colors-accent)' }}>{agency.name}</RouterLink></Text>
            ) : <Text color="fg.muted">{t('agencies.independent')}</Text>}
            <Text fontSize="sm" color="fg.subtle" mt="1">{t('agencies.yearsActive', { count: agent.yearsActive })} · {t('agencies.speaks')}: {agent.languages.map((x) => t(`langName.${x}`)).join(', ')}</Text>
          </Box>
        </HStack>
        <Box minW={{ md: '300px' }}><PhoneReveal phone={agent.phone} compact /></Box>
      </Flex>
      <Stack as="section" gap="5" mt="10">
        <Heading as="h2" textStyle="h2">{t('agencies.listings')} · {listings.length}</Heading>
        {listings.length ? <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="5">{listings.map((it) => <ListingCard key={it.id} listing={it} />)}</SimpleGrid> : <EmptyState title={t('search.emptyTitle')} />}
      </Stack>
    </Container>
  )
}
