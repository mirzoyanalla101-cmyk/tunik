import { Box, Container, Grid, Link, Stack, Text, Separator, Flex } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router'
import { Logo } from '../common/Logo'
import { useLocale } from '../../hooks/useLocale'

export function Footer() {
  const { t, path, rate } = useLocale()
  const cols = [
    {
      title: t('footer.explore'),
      links: [
        ['/search?deal=sale', t('nav.buy')],
        ['/search?deal=rent', t('nav.rent')],
        ['/search?deal=daily', t('nav.daily')],
        ['/locations', t('nav.locations')],
        ['/market', t('nav.market')],
        ['/mortgage', t('nav.mortgage')],
      ],
    },
    {
      title: t('footer.company'),
      links: [
        ['/about', t('pages.about')],
        ['/agencies', t('nav.agencies')],
        ['/sell', t('nav.sell')],
        ['/pricing', t('nav.forAgencies')],
        ['/help', t('pages.help')],
        ['/contact', t('pages.contact')],
      ],
    },
    {
      title: t('footer.legal'),
      links: [
        ['/legal/terms', t('pages.terms')],
        ['/legal/privacy', t('pages.privacy')],
        ['/legal/cookies', t('pages.cookies')],
        ['/legal/listing-rules', t('pages.rules')],
      ],
    },
  ]
  return (
    <Box as="footer" bg="bg.inverted" color="fg.inverted" mt="20">
      <Container maxW="7xl" px={{ base: '4', md: '6' }} py={{ base: '12', md: '16' }}>
        <Grid templateColumns={{ base: '1fr', md: '1.4fr repeat(3, 1fr)' }} gap={{ base: '10', md: '8' }}>
          <Stack gap="4" maxW="xs">
            <Logo inverted />
            <Text fontSize="sm" color="ink.300">{t('footer.about')}</Text>
          </Stack>
          {cols.map((c) => (
            <Stack key={c.title} gap="3" as="nav" aria-label={c.title}>
              <Text textStyle="eyebrow" color="ink.400">{c.title}</Text>
              {c.links.map(([to, label]) => (
                <Link key={to} asChild color="ink.200" fontSize="sm" _hover={{ color: 'white' }}>
                  <RouterLink to={path(to)}>{label}</RouterLink>
                </Link>
              ))}
            </Stack>
          ))}
        </Grid>
        <Separator my="10" borderColor="ink.700" />
        <Flex direction={{ base: 'column', md: 'row' }} gap="2" justify="space-between" fontSize="xs" color="ink.400">
          <Text>{t('footer.rights', { year: new Date().getFullYear() })}</Text>
          <Text>{t('footer.rate', { rate })}</Text>
        </Flex>
      </Container>
    </Box>
  )
}
