import { Badge, HStack } from '@chakra-ui/react'
import { BadgeCheck, Box as BoxIcon, Sparkles, TrendingDown } from 'lucide-react'
import type { Listing } from '../../types'
import { useLocale } from '../../hooks/useLocale'
import { isNew, priceDrop } from './listingUtils'

export function ListingBadges({ listing, max = 3, onImage }: { listing: Listing; max?: number; onImage?: boolean }) {
  const { t } = useLocale()
  const items: { key: string; label: string; color: string; icon?: React.ReactNode }[] = []
  if (listing.status === 'sold') items.push({ key: 'sold', label: t('badge.sold'), color: 'status.sold' })
  if (listing.status === 'rented') items.push({ key: 'rented', label: t('badge.rented'), color: 'status.rented' })
  if (listing.promoted) items.push({ key: 'promoted', label: t('badge.promoted'), color: 'status.promoted', icon: <Sparkles size={12} /> })
  if (priceDrop(listing)) items.push({ key: 'drop', label: t('badge.priceDrop'), color: 'status.priceDrop', icon: <TrendingDown size={12} /> })
  if (isNew(listing)) items.push({ key: 'new', label: t('badge.new'), color: 'status.new' })
  if (listing.verified) items.push({ key: 'verified', label: t('badge.verified'), color: 'status.verified', icon: <BadgeCheck size={12} /> })
  if (listing.tourUrl) items.push({ key: 'tour', label: t('badge.tour'), color: 'ink.700', icon: <BoxIcon size={12} /> })
  return (
    <HStack gap="1.5" flexWrap="wrap">
      {items.slice(0, max).map((b) => (
        <Badge
          key={b.key}
          size="sm"
          gap="1"
          px="1.5"
          borderRadius="sm"
          fontWeight="600"
          bg={onImage ? 'rgba(255,255,255,0.94)' : 'bg.surface'}
          color={b.color}
          borderWidth={onImage ? 0 : '1px'}
          borderColor="border.default"
          boxShadow={onImage ? 'xs' : undefined}
        >
          {b.icon}
          {b.label}
        </Badge>
      ))}
    </HStack>
  )
}
