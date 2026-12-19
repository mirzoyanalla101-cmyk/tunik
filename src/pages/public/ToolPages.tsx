import { Box, Button, Container, Field, Flex, Grid, Heading, HStack, IconButton, Input, InputGroup, Link, SimpleGrid, Stack, Table, Text } from '@chakra-ui/react'
import { Link as RouterLink, useSearchParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Heart, Scale, Trash2, X } from 'lucide-react'
import { useLocale } from '../../hooks/useLocale'
import { useCompare, useSaved } from '../../hooks/useStore'
import { useDistrictStats, useListingsByIds } from '../../features/listings/queries'
import { ListingCard, useListingFacts } from '../../features/listings/ListingCard'
import { ListingGridSkeleton } from '../../components/common/ListingSkeleton'
import { EmptyState } from '../../components/common/States'
import { SafeImage } from '../../components/common/SafeImage'
import { Seo } from '../../components/common/Seo'
import { calculateMortgage } from '../../utils/mortgage'
import { convertFromUsd, convertToUsd } from '../../utils/money'
import { districtBySlug, districtsOfCity } from '../../data/locations'
import type { Listing } from '../../types'

export function SavedPage() {
  const { t, path } = useLocale()
  const { ids, clear } = useSaved()
  const { data, isLoading } = useListingsByIds(ids)
  return (
    <Container maxW="7xl" px={{ base: '4', md: '6' }} py={{ base: '8', md: '12' }}>
      <Seo title={t('saved.title')} noindex />
      <Flex justify="space-between" align="flex-end" gap="4" mb="2">
        <Heading as="h1" textStyle="h1">{t('saved.title')}</Heading>
        {ids.length > 0 && <Button variant="ghost" size="sm" onClick={clear}><Trash2 size={15} />{t('saved.clear')}</Button>}
      </Flex>
      <Text color="fg.muted" fontSize="sm" mb="8">{t('saved.deviceNote')}</Text>
      {ids.length === 0 ? (
        <EmptyState icon={<Heart size={32} strokeWidth={1.5} />} title={t('saved.emptyTitle')} text={t('saved.emptyText')} action={<Button asChild colorPalette="tuff"><RouterLink to={path('/search')}>{t('saved.browse')}</RouterLink></Button>} />
      ) : isLoading ? <ListingGridSkeleton count={Math.min(ids.length, 6)} /> : (
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="5">{data?.map((it) => <ListingCard key={it.id} listing={it} />)}</SimpleGrid>
      )}
    </Container>
  )
}

function CompareFacts({ l }: { l: Listing }) {
  return <>{useListingFacts(l).join(' · ')}</>
}

export function ComparePage() {
  const { t, l, path, money, num } = useLocale()
  const { ids, remove } = useCompare()
  const { data, isLoading } = useListingsByIds(ids)
  const items = data ?? []
  const ppm = (x: Listing) => (x.deal === 'sale' && x.areaM2 ? x.priceUsd / x.areaM2 : null)
  const bestPpm = Math.min(...items.map((x) => ppm(x) ?? Infinity))
  const rows: [string, (x: Listing) => React.ReactNode][] = [
    [t('compare.price'), (x) => <Text textStyle="price">{money(x.priceUsd)}</Text>],
    [t('price.ppm'), (x) => { const v = ppm(x); return v ? <HStack gap="2"><Text>{money(v)}</Text>{v === bestPpm && items.length > 1 && <Text fontSize="xs" color="success" fontWeight="600">{t('compare.best')}</Text>}</HStack> : '—' }],
    [t('compare.location'), (x) => l(districtBySlug(x.districtSlug)?.name)],
    [t('listing.keyFacts'), (x) => <CompareFacts l={x} />],
    [t('listing.condition'), (x) => (x.type === 'land' ? '—' : t(`condition.${x.condition}`))],
    [t('listing.building'), (x) => (x.buildingType ? t(`building.${x.buildingType}`) : '—')],
    [t('listing.year'), (x) => x.yearBuilt ?? '—'],
    [t('listing.area'), (x) => `${num(x.areaM2)} ${t('units.m2')}`],
    [t('listing.features'), (x) => x.amenities.map((a) => t(`amenity.${a}`)).join(', ') || '—'],
  ]
  return (
    <Container maxW="7xl" px={{ base: '4', md: '6' }} py={{ base: '8', md: '12' }}>
      <Seo title={t('compare.title')} noindex />
      <Heading as="h1" textStyle="h1" mb="8">{t('compare.title')}</Heading>
      {ids.length === 0 ? (
        <EmptyState icon={<Scale size={32} strokeWidth={1.5} />} title={t('compare.emptyTitle')} text={t('compare.emptyText')} action={<Button asChild colorPalette="tuff"><RouterLink to={path('/search')}>{t('saved.browse')}</RouterLink></Button>} />
      ) : isLoading ? <ListingGridSkeleton count={ids.length} columns={{ base: 2, md: 4 }} /> : (
        <Box overflowX="auto" borderWidth="1px" borderColor="border.subtle" borderRadius="lg" bg="bg.surface">
          <Table.Root size="sm" minW={`${180 + items.length * 220}px`} css={{ tableLayout: 'fixed' }}>
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeader w="180px" />
                {items.map((x) => (
                  <Table.ColumnHeader key={x.id} verticalAlign="top" p="3">
                    <Stack gap="2" position="relative">
                      <SafeImage src={x.photos[0]} alt="" width={240} height={160} borderRadius="md" aspectRatio={1.5} />
                      <IconButton aria-label={t('compare.remove')} size="xs" position="absolute" top="1" right="1" borderRadius="full" bg="white" color="ink.800" onClick={() => remove(x.id)}><X size={14} /></IconButton>
                      <Link asChild fontWeight="600" fontSize="sm" textTransform="none" letterSpacing="normal" color="fg.default"><RouterLink to={path(`/listing/${x.id}`)}>{l(x.title)}</RouterLink></Link>
                    </Stack>
                  </Table.ColumnHeader>
                ))}
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {rows.map(([label, render]) => (
                <Table.Row key={label}>
                  <Table.Cell fontWeight="600" color="fg.muted" fontSize="sm" position="sticky" left="0" bg="bg.surface" zIndex="1">{label}</Table.Cell>
                  {items.map((x) => <Table.Cell key={x.id} fontSize="sm" verticalAlign="top">{render(x)}</Table.Cell>)}
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
        </Box>
      )}
    </Container>
  )
}

export function MortgagePage() {
  const { t, money, currency, path } = useLocale()
  const [sp] = useSearchParams()
  const priceUsd = Number(sp.get('price')) || 120000
  const schema = z
    .object({
      price: z.number({ message: t('mortgage.errPositive') }).positive(t('mortgage.errPositive')),
      down: z.number({ message: t('mortgage.errPositive') }).min(0, t('mortgage.errPositive')),
      rate: z.number({ message: t('mortgage.errRate') }).min(0, t('mortgage.errRate')).max(40, t('mortgage.errRate')),
      years: z.number({ message: t('mortgage.errYears') }).int(t('mortgage.errYears')).min(1, t('mortgage.errYears')).max(30, t('mortgage.errYears')),
    })
    .refine((v) => v.down < v.price, { message: t('mortgage.errDown'), path: ['down'] })
  type Values = z.infer<typeof schema>
  const initialPrice = Math.round(convertFromUsd(priceUsd, currency))
  const { register, watch, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: { price: initialPrice, down: Math.round(initialPrice * 0.2), rate: 12, years: 20 },
  })
  const v = watch()
  const valid = schema.safeParse(v).success
  const r = valid ? calculateMortgage({ price: convertToUsd(v.price, currency), downPayment: convertToUsd(v.down, currency), annualRatePct: v.rate, years: v.years }) : null
  const sym = currency === 'USD' ? '$' : '֏'
  const field = (name: keyof Values, label: string, addon?: string, step?: string) => (
    <Field.Root invalid={!!formState.errors[name]}>
      <Field.Label>{label}</Field.Label>
      <InputGroup endAddon={addon}>
        <Input type="number" inputMode="decimal" step={step ?? '1'} bg="bg.surface" {...register(name, { valueAsNumber: true })} />
      </InputGroup>
      <Field.ErrorText>{formState.errors[name]?.message}</Field.ErrorText>
    </Field.Root>
  )
  const share = r && r.totalPaid ? r.loan / r.totalPaid : 0
  return (
    <Container maxW="6xl" px={{ base: '4', md: '6' }} py={{ base: '8', md: '12' }}>
      <Seo title={t('mortgage.title')} description={t('mortgage.subtitle')} />
      <Heading as="h1" textStyle="h1">{t('mortgage.title')}</Heading>
      <Text color="fg.muted" mt="2" mb="8" maxW="2xl">{t('mortgage.subtitle')}</Text>
      <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap="8">
        <Stack asChild gap="5"><form onSubmit={(e) => e.preventDefault()} noValidate>
          {field('price', t('mortgage.price'), sym)}
          {field('down', t('mortgage.down'), sym)}
          <SimpleGrid columns={2} gap="4">
            {field('rate', t('mortgage.rate'), '%', '0.1')}
            {field('years', t('mortgage.years'))}
          </SimpleGrid>
        </form></Stack>
        <Stack gap="5" p={{ base: '5', md: '8' }} bg="bg.surface" borderRadius="xl" borderWidth="1px" borderColor="border.subtle" aria-live="polite">
          <Box>
            <Text fontSize="sm" color="fg.muted">{t('mortgage.monthly')}</Text>
            <Text textStyle="price" fontSize={{ base: '3xl', md: '4xl' }}>{r ? money(r.monthly) : '—'}</Text>
          </Box>
          <Box h="3" borderRadius="full" bg="tuff.200" overflow="hidden" aria-hidden><Box h="100%" w={`${share * 100}%`} bg="ink.800" transition="width .3s" /></Box>
          <Stack gap="2" fontSize="sm">
            {[[t('mortgage.loan'), r?.loan, 'ink.800'], [t('mortgage.interest'), r?.totalInterest, 'tuff.200'], [t('mortgage.total'), r?.totalPaid]].map(([k, val, c]) => (
              <Flex key={k as string} justify="space-between" py="2" borderBottomWidth="1px" borderColor="border.subtle">
                <HStack gap="2">{c && <Box w="2.5" h="2.5" borderRadius="sm" bg={c as string} />}<Text color="fg.muted">{k as string}</Text></HStack>
                <Text fontWeight="600">{typeof val === 'number' ? money(val) : '—'}</Text>
              </Flex>
            ))}
          </Stack>
          {valid && (
            <Button asChild variant="outline">
              <RouterLink to={path(`/search?deal=sale&pmax=${Math.round(v.price)}&cur=${currency}&sort=price_desc`)}>{t('mortgage.findHomes')}</RouterLink>
            </Button>
          )}
          <Text fontSize="xs" color="fg.subtle">{t('mortgage.disclaimer')}</Text>
        </Stack>
      </Grid>
    </Container>
  )
}

export function MarketPage() {
  const { t, l, path, money } = useLocale()
  const { data } = useDistrictStats()
  const ds = districtsOfCity('yerevan')
  const max = Math.max(...(data?.map((d) => d.medianPpmUsd ?? 0) ?? [1]))
  const rows = ds.map((d) => ({ d, s: data?.find((x) => x.slug === d.slug) })).sort((a, b) => (b.s?.medianPpmUsd ?? 0) - (a.s?.medianPpmUsd ?? 0))
  return (
    <Container maxW="6xl" px={{ base: '4', md: '6' }} py={{ base: '8', md: '12' }}>
      <Seo title={t('market.title')} description={t('market.subtitle')} />
      <Heading as="h1" textStyle="h1">{t('market.title')}</Heading>
      <Text color="fg.muted" mt="2" mb="8" maxW="2xl">{t('market.subtitle')}</Text>
      <Box borderWidth="1px" borderColor="border.subtle" borderRadius="lg" bg="bg.surface" overflowX="auto">
        <Table.Root size="md" minW="560px">
          <Table.Header>
            <Table.Row bg="bg.subtle">
              <Table.ColumnHeader>{t('market.district')}</Table.ColumnHeader>
              <Table.ColumnHeader>{t('market.ppm')}</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="end">{t('market.rent')}</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="end">{t('market.count')}</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {rows.map(({ d, s }) => (
              <Table.Row key={d.slug}>
                <Table.Cell><Link asChild fontWeight="500"><RouterLink to={path(`/locations/yerevan/${d.slug}`)}>{l(d.name)}</RouterLink></Link></Table.Cell>
                <Table.Cell w="45%">
                  <HStack gap="3">
                    <Box flex="1" h="2" bg="bg.muted" borderRadius="full" overflow="hidden"><Box h="100%" w={`${((s?.medianPpmUsd ?? 0) / max) * 100}%`} bg="tuff.500" borderRadius="full" /></Box>
                    <Text textStyle="price" fontSize="sm" minW="20" textAlign="end">{s?.medianPpmUsd ? money(s.medianPpmUsd) : '—'}</Text>
                  </HStack>
                </Table.Cell>
                <Table.Cell textAlign="end" fontSize="sm">{s?.medianRentUsd ? money(s.medianRentUsd) : '—'}</Table.Cell>
                <Table.Cell textAlign="end" fontSize="sm" color="fg.muted">{s ? s.sale + s.rent + s.daily : 0}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Box>
      <Text fontSize="sm" color="fg.subtle" mt="4">{t('market.note')}</Text>
    </Container>
  )
}
