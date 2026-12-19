import { Accordion, Badge, Box, Button, Container, Grid, Heading, HStack, List, SimpleGrid, Stack, Text } from '@chakra-ui/react'
import { Link as RouterLink, useParams } from 'react-router'
import { Check, Clock, Home, Mail, MapPin } from 'lucide-react'
import { useLocale } from '../../hooks/useLocale'
import { Seo } from '../../components/common/Seo'
import { EmptyState } from '../../components/common/States'
import { about, CONTACT_EMAIL, faq, legal, type LegalKey } from '../../data/content'

function PageHead({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <Stack gap="3" mb={{ base: '8', md: '12' }} maxW="3xl">
      {eyebrow && <Text textStyle="eyebrow" color="accent">{eyebrow}</Text>}
      <Heading as="h1" textStyle="h1">{title}</Heading>
      {subtitle && <Text fontSize="lg" color="fg.muted">{subtitle}</Text>}
    </Stack>
  )
}

export function SellPage() {
  const { t } = useLocale()
  const steps = [1, 2, 3, 4] as const
  return (
    <Container maxW="6xl" px={{ base: '4', md: '6' }} py={{ base: '8', md: '14' }}>
      <Seo title={t('sell.title')} description={t('sell.subtitle')} />
      <PageHead eyebrow={t('sell.eyebrow')} title={t('sell.title')} subtitle={t('sell.subtitle')} />
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="6" as="ol" listStyleType="none">
        {steps.map((n) => (
          <Stack as="li" key={n} gap="2" borderTopWidth="2px" borderColor={n === 1 ? 'accent' : 'border.default'} pt="4">
            <Text fontFamily="heading" fontSize="3xl" color="tuff.300" lineHeight="1">{n}</Text>
            <Text fontWeight="600">{t(`sell.step${n}`)}</Text>
            <Text fontSize="sm" color="fg.muted">{t(`sell.step${n}Text`)}</Text>
          </Stack>
        ))}
      </SimpleGrid>
      <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap="5" mt="12">
        {(['free', 'paid'] as const).map((k) => (
          <Stack key={k} p="6" borderRadius="xl" bg={k === 'free' ? 'bg.surface' : 'accent.subtle'} borderWidth="1px" borderColor={k === 'free' ? 'border.subtle' : 'tuff.100'} gap="3">
            <Text fontWeight="600" fontSize="lg">{t(`sell.${k}Title`)}</Text>
            <List.Root gap="2" variant="plain">
              {[1, 2, 3].map((i) => (
                <List.Item key={i} fontSize="sm"><List.Indicator asChild color="pine.600"><Check size={16} /></List.Indicator>{t(`sell.${k}${i}`)}</List.Item>
              ))}
            </List.Root>
          </Stack>
        ))}
      </Grid>
      <Stack mt="10" p="6" borderRadius="xl" bg="bg.inverted" color="fg.inverted" gap="4" direction={{ base: 'column', md: 'row' }} align={{ md: 'center' }} justify="space-between">
        <Text maxW="2xl">{t('sell.availability')}</Text>
        <Button asChild colorPalette="tuff" flexShrink={0}>
          <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Tunik listing')}`}><Mail size={16} />{t('sell.cta')}</a>
        </Button>
      </Stack>
    </Container>
  )
}

export function PricingPage() {
  const { t, money } = useLocale()
  const plans = [
    { key: 'start', price: 29, listings: 25, credits: 5, agents: 2, feats: ['leads', 'profile'] },
    { key: 'pro', price: 79, listings: 100, credits: 25, agents: 8, feats: ['leads', 'profile', 'import', 'stats'], popular: true },
    { key: 'business', price: 189, listings: 0, credits: 80, agents: 25, feats: ['leads', 'profile', 'import', 'stats', 'verified'] },
  ]
  return (
    <Container maxW="6xl" px={{ base: '4', md: '6' }} py={{ base: '8', md: '14' }}>
      <Seo title={t('pricing.title')} description={t('pricing.subtitle')} />
      <PageHead eyebrow={t('pricing.eyebrow')} title={t('pricing.title')} subtitle={t('pricing.subtitle')} />
      <SimpleGrid columns={{ base: 1, md: 3 }} gap="5" alignItems="stretch">
        {plans.map((p) => (
          <Stack key={p.key} p="6" gap="4" bg="bg.surface" borderRadius="xl" borderWidth={p.popular ? '2px' : '1px'} borderColor={p.popular ? 'accent' : 'border.subtle'} position="relative" boxShadow={p.popular ? 'md' : 'xs'}>
            {p.popular && <Badge position="absolute" top="-3" left="6" colorPalette="tuff" variant="solid">{t('pricing.popular')}</Badge>}
            <Text fontWeight="600" fontSize="lg">{t(`pricing.${p.key}`)}</Text>
            <Text textStyle="price" fontSize="3xl">{money(p.price)}<Text as="span" fontSize="sm" color="fg.muted" fontWeight="400"> {t('pricing.month')}</Text></Text>
            <List.Root gap="2" variant="plain" flex="1">
              {[p.listings ? t('pricing.listings', { count: p.listings }) : t('pricing.unlimited'), t('pricing.credits', { count: p.credits }), t('pricing.agents', { count: p.agents }), ...p.feats.map((f) => t(`pricing.${f}`))].map((f) => (
                <List.Item key={f} fontSize="sm"><List.Indicator asChild color="pine.600"><Check size={16} /></List.Indicator>{f}</List.Item>
              ))}
            </List.Root>
            <Button asChild variant={p.popular ? 'solid' : 'outline'} colorPalette={p.popular ? 'tuff' : undefined}>
              <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Tunik ${p.key} plan`)}`}>{t('pricing.cta')}</a>
            </Button>
          </Stack>
        ))}
      </SimpleGrid>
    </Container>
  )
}

export function AboutPage() {
  const { t, l } = useLocale()
  return (
    <Container maxW="4xl" px={{ base: '4', md: '6' }} py={{ base: '8', md: '14' }}>
      <Seo title={t('pages.about')} description={t('footer.about')} />
      <PageHead title={t('pages.about')} subtitle={t('footer.about')} />
      <Stack gap="10">
        {about.map((s) => (
          <Grid key={s.title.en} templateColumns={{ base: '1fr', md: '1fr 2fr' }} gap="4" borderTopWidth="1px" borderColor="border.subtle" pt="6">
            <Heading as="h2" fontFamily="heading" fontWeight="500" fontSize="xl">{l(s.title)}</Heading>
            <Text color="fg.muted" lineHeight="1.75">{l(s.body)}</Text>
          </Grid>
        ))}
      </Stack>
    </Container>
  )
}

export function HelpPage() {
  const { t, l, path } = useLocale()
  return (
    <Container maxW="3xl" px={{ base: '4', md: '6' }} py={{ base: '8', md: '14' }}>
      <Seo title={t('pages.help')} jsonLd={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q.en, acceptedAnswer: { '@type': 'Answer', text: f.a.en } })) }} />
      <PageHead title={t('pages.help')} />
      <Accordion.Root collapsible variant="enclosed" bg="bg.surface" borderRadius="lg">
        {faq.map((f, i) => (
          <Accordion.Item key={i} value={String(i)}>
            <Accordion.ItemTrigger py="4" fontWeight="600">
              <Box flex="1" textAlign="start">{l(f.q)}</Box>
              <Accordion.ItemIndicator />
            </Accordion.ItemTrigger>
            <Accordion.ItemContent><Accordion.ItemBody color="fg.muted" lineHeight="1.7">{l(f.a)}</Accordion.ItemBody></Accordion.ItemContent>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      <Button asChild variant="outline" mt="8"><RouterLink to={path('/contact')}>{t('pages.contact')}</RouterLink></Button>
    </Container>
  )
}

export function ContactPage() {
  const { t } = useLocale()
  return (
    <Container maxW="4xl" px={{ base: '4', md: '6' }} py={{ base: '8', md: '14' }}>
      <Seo title={t('pages.contact')} description={t('pages.contactText')} />
      <PageHead title={t('pages.contact')} subtitle={t('pages.contactText')} />
      <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
        {[
          [<Mail key="m" size={20} />, t('pages.email'), <a key="a" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>],
          [<MapPin key="p" size={20} />, t('pages.office'), 'Yerevan, Armenia'],
          [<Clock key="c" size={20} />, t('pages.hours'), 'GMT+4'],
        ].map(([icon, k, v], i) => (
          <Stack key={i} p="5" bg="bg.surface" borderRadius="lg" borderWidth="1px" borderColor="border.subtle" gap="2">
            <Box color="accent">{icon}</Box>
            <Text fontSize="sm" color="fg.muted">{k}</Text>
            <Text fontWeight="600">{v}</Text>
          </Stack>
        ))}
      </SimpleGrid>
      <Button asChild colorPalette="tuff" mt="8"><a href={`mailto:${CONTACT_EMAIL}`}><Mail size={16} />{t('pages.writeUs')}</a></Button>
    </Container>
  )
}

const legalTitle: Record<LegalKey, string> = { terms: 'pages.terms', privacy: 'pages.privacy', cookies: 'pages.cookies', 'listing-rules': 'pages.rules' }

export function LegalPage() {
  const { doc } = useParams()
  const { t, l } = useLocale()
  const key = doc as LegalKey
  if (!legal[key]) return <NotFoundPage />
  return (
    <Container maxW="3xl" px={{ base: '4', md: '6' }} py={{ base: '8', md: '14' }}>
      <Seo title={t(legalTitle[key])} />
      <PageHead title={t(legalTitle[key])} />
      <Box bg="warning" color="white" fontSize="sm" px="4" py="2" borderRadius="md" mb="8" opacity="0.9">{t('pages.legalDraft')}</Box>
      <Stack gap="6">
        {legal[key].map((s) => (
          <Stack key={s.heading.en} gap="2">
            <Heading as="h2" textStyle="h3">{l(s.heading)}</Heading>
            <Text color="fg.muted" lineHeight="1.75">{l(s.text)}</Text>
          </Stack>
        ))}
      </Stack>
    </Container>
  )
}

export function NotFoundPage() {
  const { t, path } = useLocale()
  return (
    <Container maxW="3xl" py="20" px="4">
      <Seo title={t('errors.notFoundTitle')} noindex />
      <EmptyState
        icon={<Text fontFamily="heading" fontSize="5xl" color="tuff.300" lineHeight="1">404</Text>}
        title={t('errors.notFoundTitle')}
        text={t('errors.notFoundText')}
        action={<HStack><Button asChild colorPalette="tuff"><RouterLink to={path('/')}><Home size={16} />{t('errors.goHome')}</RouterLink></Button></HStack>}
      />
    </Container>
  )
}
