import { HStack, Text } from '@chakra-ui/react'
import type { Listing } from '../../types'
import { useLocale } from '../../hooks/useLocale'
import { priceDrop } from './listingUtils'

export function PriceTag({ listing, size = 'md', showPpm }: { listing: Listing; size?: 'sm' | 'md' | 'lg'; showPpm?: boolean }) {
  const { money, priceSuffix, t } = useLocale()
  const drop = priceDrop(listing)
  const fs = { sm: 'md', md: 'xl', lg: { base: '2xl', md: '3xl' } }[size]
  return (
    <div>
      <HStack gap="2" align="baseline" flexWrap="wrap">
        <Text textStyle="price" fontSize={fs} color="fg.default">
          {money(listing.priceUsd)}
          <Text as="span" fontSize="sm" fontWeight="500" color="fg.muted" ms="1">
            {priceSuffix(listing.deal)}
          </Text>
        </Text>
        {drop && (
          <Text as="s" fontSize="sm" color="fg.subtle" aria-label={`${t('badge.priceDrop')}: ${money(drop.from)}`}>
            {money(drop.from)}
          </Text>
        )}
      </HStack>
      {showPpm && listing.deal === 'sale' && listing.areaM2 > 0 && (
        <Text fontSize="sm" color="fg.muted">
          {money(listing.priceUsd / listing.areaM2)} {t('price.perM2')}
        </Text>
      )}
    </div>
  )
}
