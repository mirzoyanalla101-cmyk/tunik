import { Box, Button, HStack, Text } from '@chakra-ui/react'
import { Link as RouterLink, useLocation } from 'react-router'
import { Scale } from 'lucide-react'
import { useCompare } from '../../hooks/useStore'
import { useLocale } from '../../hooks/useLocale'

/** Floating tray shown when listings are added to compare. Hidden on the compare page and listing pages (sticky contact bar). */
export function CompareTray() {
  const { ids, clear } = useCompare()
  const { t, path } = useLocale()
  const { pathname } = useLocation()
  if (!ids.length || pathname.endsWith('/compare') || pathname.includes('/listing/')) return null
  return (
    <Box position="fixed" bottom={{ base: '3', md: '6' }} left="50%" transform="translateX(-50%)" zIndex="docked" w={{ base: 'calc(100% - 24px)', sm: 'auto' }}>
      <HStack bg="bg.inverted" color="fg.inverted" borderRadius="full" boxShadow="lg" ps="5" pe="2" py="2" gap="3" justify="space-between" role="status">
        <HStack gap="2"><Scale size={16} /><Text fontSize="sm" fontWeight="500">{t('compare.tray', { count: ids.length })}</Text></HStack>
        <HStack gap="1">
          <Button size="sm" variant="ghost" color="ink.200" _hover={{ bg: 'ink.800' }} onClick={clear}>{t('compare.clear')}</Button>
          <Button size="sm" asChild colorPalette="tuff" borderRadius="full"><RouterLink to={path('/compare')}>{t('compare.open')}</RouterLink></Button>
        </HStack>
      </HStack>
    </Box>
  )
}
