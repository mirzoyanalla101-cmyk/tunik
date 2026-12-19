import { Box, Button, Container, Drawer, Flex, HStack, IconButton, Link, Menu, Portal, Separator, Stack, Text } from '@chakra-ui/react'
import { Link as RouterLink, NavLink, useLocation, useNavigate } from 'react-router'
import { Check, ChevronDown, Globe, Heart, Menu as MenuIcon, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Logo } from '../common/Logo'
import { useLocale } from '../../hooks/useLocale'
import { useSaved } from '../../hooks/useStore'
import { LANGS, rememberLang } from '../../i18n'
import type { Currency, Lang } from '../../types'

const langShort: Record<Lang, string> = { hy: 'ՀԱՅ', en: 'EN', ru: 'РУ' }

export function useNavItems() {
  const { t } = useLocale()
  return [
    { to: '/search?deal=sale', label: t('nav.buy'), match: 'deal=sale' },
    { to: '/search?deal=rent', label: t('nav.rent'), match: 'deal=rent' },
    { to: '/search?deal=daily', label: t('nav.daily'), match: 'deal=daily' },
    { to: '/locations', label: t('nav.locations') },
    { to: '/agencies', label: t('nav.agencies') },
    { to: '/mortgage', label: t('nav.mortgage') },
  ]
}

export function LanguageMenu() {
  const { lang, t } = useLocale()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const change = (next: Lang) => {
    rememberLang(next)
    navigate(pathname.replace(/^\/(hy|en|ru)/, `/${next}`) + search)
  }
  return (
    <Menu.Root onSelect={(d) => change(d.value as Lang)} positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <Button variant="ghost" size="sm" aria-label={t('nav.language')} px="2">
          <Globe size={16} />
          {langShort[lang]}
          <ChevronDown size={14} />
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="40">
            {LANGS.map((l) => (
              <Menu.Item key={l} value={l} lang={l}>
                <Box flex="1">{t(`langName.${l}`, { lng: l })}</Box>
                {l === lang && <Check size={14} />}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

export function CurrencySwitcher() {
  const { currency, setCurrency, t } = useLocale()
  return (
    <HStack gap="0" borderWidth="1px" borderColor="border.default" borderRadius="md" p="0.5" role="group" aria-label={t('nav.currency')}>
      {(['USD', 'AMD'] as Currency[]).map((c) => (
        <Button
          key={c}
          size="2xs"
          px="2"
          variant={c === currency ? 'solid' : 'ghost'}
          colorPalette={c === currency ? 'ink' : undefined}
          aria-pressed={c === currency}
          onClick={() => setCurrency(c)}
          fontWeight="600"
        >
          {c === 'USD' ? '$ USD' : '֏ AMD'}
        </Button>
      ))}
    </HStack>
  )
}

function SavedLink() {
  const { ids } = useSaved()
  const { path, t } = useLocale()
  return (
    <IconButton asChild variant="ghost" size="sm" aria-label={`${t('nav.saved')} (${ids.length})`} position="relative">
      <RouterLink to={path('/saved')}>
        <Heart size={18} />
        {ids.length > 0 && (
          <Box as="span" position="absolute" top="0.5" right="0.5" minW="4" h="4" px="1" borderRadius="full" bg="accent" color="white" fontSize="2xs" fontWeight="700" lineHeight="4" textAlign="center">
            {ids.length}
          </Box>
        )}
      </RouterLink>
    </IconButton>
  )
}

export function Header() {
  const { path, t } = useLocale()
  const items = useNavItems()
  const { pathname, search } = useLocation()
  const [open, setOpen] = useState(false)
  const isActive = (to: string, match?: string) => {
    const [p] = to.split('?')
    if (!pathname.endsWith(p)) return false
    return match ? search.includes(match) || (match === 'deal=sale' && !search.includes('deal=')) : true
  }

  return (
    <Box as="header" position="sticky" top="0" zIndex="sticky" bg="rgba(250,248,244,0.92)" backdropFilter="saturate(1.4) blur(10px)" borderBottomWidth="1px" borderColor="border.subtle">
      <Container maxW="7xl" px={{ base: '4', md: '6' }}>
        <Flex h={{ base: '14', md: '16' }} align="center" gap="6">
          <Link asChild _hover={{ textDecoration: 'none' }} aria-label="Tunik — home">
            <RouterLink to={path('/')}>
              <Logo />
            </RouterLink>
          </Link>
          <HStack as="nav" aria-label="Main" gap="1" display={{ base: 'none', lg: 'flex' }}>
            {items.map((it) => (
              <Button key={it.to} asChild variant="ghost" size="sm" fontWeight="500" color={isActive(it.to, it.match) ? 'fg.default' : 'fg.muted'} position="relative"
                _after={isActive(it.to, it.match) ? { content: '""', position: 'absolute', left: '3', right: '3', bottom: '-1', h: '2px', bg: 'accent', borderRadius: 'full' } : undefined}>
                <NavLink to={path(it.to)}>{it.label}</NavLink>
              </Button>
            ))}
          </HStack>
          <HStack ms="auto" gap="2">
            <Box display={{ base: 'none', md: 'block' }}><CurrencySwitcher /></Box>
            <Box display={{ base: 'none', md: 'block' }}><LanguageMenu /></Box>
            <SavedLink />
            <Button asChild size="sm" colorPalette="tuff" display={{ base: 'none', md: 'inline-flex' }}>
              <RouterLink to={path('/sell')}>
                <Plus size={16} />
                {t('nav.publish')}
              </RouterLink>
            </Button>
            <IconButton variant="ghost" size="sm" aria-label={t('nav.menu')} display={{ base: 'inline-flex', lg: 'none' }} onClick={() => setOpen(true)}>
              <MenuIcon size={20} />
            </IconButton>
          </HStack>
        </Flex>
      </Container>

      <Drawer.Root open={open} onOpenChange={(e) => setOpen(e.open)} placement="end" size="xs">
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content bg="bg.canvas">
              <Drawer.Header borderBottomWidth="1px" borderColor="border.subtle">
                <Drawer.Title><Logo /></Drawer.Title>
                <Drawer.CloseTrigger asChild>
                  <IconButton variant="ghost" size="sm" aria-label={t('nav.close')}><X size={18} /></IconButton>
                </Drawer.CloseTrigger>
              </Drawer.Header>
              <Drawer.Body py="4">
                <Stack gap="1" as="nav" aria-label="Mobile">
                  {[...items, { to: '/market', label: t('nav.market') }, { to: '/saved', label: t('nav.saved') }, { to: '/compare', label: t('nav.compare') }, { to: '/sell', label: t('nav.sell') }, { to: '/pricing', label: t('nav.forAgencies') }].map((it) => (
                    <Button key={it.to} asChild variant="ghost" justifyContent="flex-start" size="lg" fontWeight="500" onClick={() => setOpen(false)}>
                      <RouterLink to={path(it.to)}>{it.label}</RouterLink>
                    </Button>
                  ))}
                </Stack>
                <Separator my="4" />
                <Stack gap="4">
                  <HStack justify="space-between"><Text fontSize="sm" color="fg.muted">{t('nav.currency')}</Text><CurrencySwitcher /></HStack>
                  <HStack justify="space-between"><Text fontSize="sm" color="fg.muted">{t('nav.language')}</Text><LanguageMenu /></HStack>
                </Stack>
              </Drawer.Body>
              <Drawer.Footer>
                <Button asChild colorPalette="tuff" w="full" onClick={() => setOpen(false)}>
                  <RouterLink to={path('/sell')}><Plus size={16} />{t('nav.publish')}</RouterLink>
                </Button>
              </Drawer.Footer>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    </Box>
  )
}
