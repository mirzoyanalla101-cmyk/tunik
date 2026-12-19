import { Box, Flex, HStack, IconButton, LinkBox, LinkOverlay, Stack, Text } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router'
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { useRef, useState } from 'react'
import type { Listing } from '../../types'
import { useLocale } from '../../hooks/useLocale'
import { cityBySlug, districtBySlug } from '../../data/locations'
import { SafeImage } from '../../components/common/SafeImage'
import { ListingBadges } from './ListingBadges'
import { CompareButton, SaveButton } from './ActionButtons'
import { PriceTag } from './PriceTag'
import { listingPath } from './listingUtils'

export function useListingFacts(l: Listing) {
  const { t, num } = useLocale()
  const facts: string[] = []
  if (l.type === 'land') {
    facts.push(t('units.land', { area: num(l.landM2 ?? l.areaM2) }))
    return facts
  }
  if (l.rooms && l.type !== 'commercial') facts.push(t('units.rooms', { count: l.rooms }))
  facts.push(`${num(l.areaM2)} ${t('units.m2')}`)
  if (l.type === 'house' && l.landM2) facts.push(t('units.land', { area: num(l.landM2) }))
  else if (l.floor && l.floorsTotal) facts.push(t('units.floorShort', { floor: l.floor, total: l.floorsTotal }))
  return facts
}

export function useListingPlace(l: Listing) {
  const { l: loc } = useLocale()
  const d = districtBySlug(l.districtSlug)
  const c = cityBySlug(l.citySlug)
  const area = [loc(d?.name), d?.citySlug === 'yerevan' ? loc(c?.name) : null].filter(Boolean).join(', ')
  const placeLine = l.showExactAddress ? `${loc(l.street)}, ${area}` : area
  return placeLine
}

interface Props {
  listing: Listing
  variant?: 'grid' | 'row' | 'compact'
  eager?: boolean
  highlighted?: boolean
  onHover?: (id: string | null) => void
}

export function ListingCard({ listing, variant = 'grid', eager, highlighted, onHover }: Props) {
  const { l, t, path } = useLocale()
  const facts = useListingFacts(listing)
  const place = useListingPlace(listing)
  const title = l(listing.title)
  const isRow = variant === 'row'
  const compact = variant === 'compact'
  const photos = listing.photos.slice(0, compact ? 1 : 5)

  return (
    <LinkBox
      as="article"
      role="group"
      display="flex"
      flexDirection={isRow ? { base: 'column', sm: 'row' } : 'column'}
      bg="bg.surface"
      borderRadius="lg"
      overflow="hidden"
      borderWidth="1px"
      borderColor={highlighted ? 'tuff.400' : 'border.subtle'}
      boxShadow={highlighted ? 'md' : 'xs'}
      transition="box-shadow .2s ease, border-color .2s ease, transform .2s ease"
      _hover={{ boxShadow: 'md' }}
      onMouseEnter={() => onHover?.(listing.id)}
      onMouseLeave={() => onHover?.(null)}
      h="100%"
    >
      <Box position="relative" flexShrink={0} w={isRow ? { base: '100%', sm: '44%', lg: '40%' } : '100%'}>
        <PhotoStrip photos={photos} alt={title} eager={eager} ratio={compact ? 0.56 : isRow ? 0.72 : 0.68} />
        {!compact && (
          <>
            <Box position="absolute" top="2.5" left="2.5" right="12" pointerEvents="none">
              <ListingBadges listing={listing} onImage max={2} />
            </Box>
            <Box position="absolute" top="2" right="2" zIndex="2">
              <SaveButton id={listing.id} />
            </Box>
          </>
        )}
      </Box>

      <Stack gap={compact ? '1' : '2'} p={compact ? '3' : '4'} flex="1" minW="0">
        <PriceTag listing={listing} size={compact ? 'sm' : 'md'} showPpm={!compact} />
        <Text fontSize="sm" color="fg.default" fontWeight="500">
          {facts.join(' · ')}
        </Text>
        <LinkOverlay asChild>
          <RouterLink to={path(listingPath(listing))}>
            <Text fontSize="sm" color="fg.muted" lineClamp={compact ? 1 : 2}>
              {title}
            </Text>
          </RouterLink>
        </LinkOverlay>
        <HStack gap="1" color="fg.subtle" fontSize="sm" minW="0">
          <MapPin size={14} style={{ flexShrink: 0 }} />
          <Text truncate>{place}</Text>
        </HStack>
        {!compact && (
          <Flex mt="auto" pt="2" justify="space-between" align="center" gap="2">
            <Text fontSize="xs" color="fg.subtle">
              {listing.agentId ? '' : t('listing.privateOwner')}
            </Text>
            <Box position="relative" zIndex="1">
              <CompareButton id={listing.id} />
            </Box>
          </Flex>
        )}
      </Stack>
    </LinkBox>
  )
}

/** Swipeable photo strip (CSS scroll-snap on touch, arrow buttons on hover for mouse users). */
function PhotoStrip({ photos, alt, eager, ratio }: { photos: string[]; alt: string; eager?: boolean; ratio: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [idx, setIdx] = useState(0)
  const go = (dir: number) => (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const el = ref.current
    if (!el) return
    el.scrollTo({ left: el.clientWidth * Math.max(0, Math.min(photos.length - 1, idx + dir)), behavior: 'smooth' })
  }
  return (
    <Box position="relative" h="100%">
      <Flex
        ref={ref}
        overflowX="auto"
        scrollSnapType="x mandatory"
        h="100%"
        css={{ scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}
        onScroll={(e) => setIdx(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {photos.map((p, i) => (
          <Box key={p + i} flex="0 0 100%" scrollSnapAlign="start" aspectRatio={1 / ratio} h="100%">
            <SafeImage src={p} alt={i === 0 ? alt : ''} width={560} height={Math.round(560 * ratio)} eager={eager && i === 0} h="100%" sizes="(max-width: 768px) 100vw, 420px" />
          </Box>
        ))}
      </Flex>
      {photos.length > 1 && (
        <>
          <HStack position="absolute" bottom="2" left="50%" transform="translateX(-50%)" gap="1" pointerEvents="none">
            {photos.map((_, i) => (
              <Box key={i} w="1.5" h="1.5" borderRadius="full" bg={i === idx ? 'white' : 'whiteAlpha.600'} boxShadow="xs" />
            ))}
          </HStack>
          {(['prev', 'next'] as const).map((d) => (
            <IconButton
              key={d}
              aria-label={d}
              tabIndex={-1}
              size="xs"
              borderRadius="full"
              position="absolute"
              top="50%"
              transform="translateY(-50%)"
              {...(d === 'prev' ? { left: '2' } : { right: '2' })}
              bg="rgba(255,255,255,0.92)"
              color="ink.800"
              opacity="0"
              _groupHover={{ opacity: (d === 'prev' ? idx > 0 : idx < photos.length - 1) ? 1 : 0 }}
              transition="opacity .2s"
              zIndex="2"
              display={{ base: 'none', md: 'inline-flex' }}
              onClick={go(d === 'prev' ? -1 : 1)}
            >
              {d === 'prev' ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </IconButton>
          ))}
        </>
      )}
    </Box>
  )
}
