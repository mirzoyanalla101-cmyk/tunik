import { Box, Container, Link, Text } from '@chakra-ui/react'
import { Navigate, Outlet, useLocation, useParams } from 'react-router'
import { useEffect } from 'react'
import { Info } from 'lucide-react'
import i18n, { isLang, detectLang, rememberLang } from '../../i18n'
import { Header } from './Header'
import { Footer } from './Footer'
import { CompareTray } from './CompareTray'
import { useLocale } from '../../hooks/useLocale'

function SampleBanner() {
  const { t } = useLocale()
  return (
    <Box bg="tuff.50" borderBottomWidth="1px" borderColor="tuff.100" color="tuff.800" fontSize="xs">
      <Container maxW="7xl" px={{ base: '4', md: '6' }} py="1.5" display="flex" gap="2" alignItems="center">
        <Info size={14} style={{ flexShrink: 0 }} />
        <Text>{t('sample.banner')}</Text>
      </Container>
    </Box>
  )
}

/** Validates the :lang URL segment, syncs i18next and <html lang>. */
export function PublicLayout() {
  const { lang } = useParams()
  const { pathname, search } = useLocation()
  const valid = isLang(lang)

  useEffect(() => {
    if (!valid) return
    if (i18n.language !== lang) void i18n.changeLanguage(lang)
    document.documentElement.lang = lang
    rememberLang(lang)
  }, [lang, valid])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  if (!valid) return <Navigate to={`/${detectLang()}${pathname === '/' ? '' : pathname}${search}`} replace />
  if (i18n.language !== lang) void i18n.changeLanguage(lang)

  return (
    <Box minH="100dvh" display="flex" flexDirection="column">
      <Link href="#main" position="absolute" left="-9999px" _focus={{ left: '4', top: '4', zIndex: 'skipLink', bg: 'bg.surface', p: '3', borderRadius: 'md', boxShadow: 'md' }}>
        {i18n.t('nav.skip')}
      </Link>
      <SampleBanner />
      <Header />
      <Box as="main" id="main" flex="1">
        <Outlet />
      </Box>
      <Footer />
      <CompareTray />
    </Box>
  )
}
