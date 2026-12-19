import { Avatar, Box, Button, HStack, Link, Stack, Text } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router'
import { BadgeCheck, MessageCircle, Phone, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import type { Listing } from '../../types'
import { useLocale } from '../../hooks/useLocale'
import { agencyBySlug, agentById } from '../../data/agencies'

export function useContact(listing: Listing) {
  const { l, t } = useLocale()
  const agent = agentById(listing.agentId)
  const agency = agent?.agencySlug ? agencyBySlug(agent.agencySlug) : undefined
  return {
    agent,
    agency,
    name: agent ? l(agent.name) : l(listing.ownerName) || t('listing.privateOwner'),
    role: agent ? (agency ? t('listing.agentAt', { agency: agency.name }) : t('agencies.independent')) : t('listing.privateOwner'),
    phone: agent?.phone ?? listing.ownerPhone ?? '',
    verified: agent?.verified ?? false,
  }
}

/**
 * Phone numbers are revealed on click, not rendered in the HTML, to slow down
 * scrapers. Release 4 moves the reveal behind a rate-limited server function
 * that also logs the lead for the agent's statistics.
 */
export function PhoneReveal({ phone, compact }: { phone: string; compact?: boolean }) {
  const { t } = useLocale()
  const [shown, setShown] = useState(false)
  const digits = phone.replace(/[^\d+]/g, '')
  if (!shown)
    return (
      <Button colorPalette="tuff" flex="1" size={compact ? 'md' : 'lg'} onClick={() => setShown(true)}>
        <Phone size={17} />
        {compact ? t('listing.call') : t('listing.showPhone')}
      </Button>
    )
  return (
    <HStack flex="1" gap="2">
      <Button asChild colorPalette="tuff" flex="1" size={compact ? 'md' : 'lg'}>
        <a href={`tel:${digits}`}>
          <Phone size={17} />
          {phone}
        </a>
      </Button>
      <Button asChild variant="outline" size={compact ? 'md' : 'lg'} aria-label={t('listing.whatsapp')}>
        <a href={`https://wa.me/${digits.replace('+', '')}`} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={17} />
          {!compact && t('listing.whatsapp')}
        </a>
      </Button>
    </HStack>
  )
}

export function ContactCard({ listing }: { listing: Listing }) {
  const { t, path } = useLocale()
  const c = useContact(listing)
  return (
    <Stack gap="4" bg="bg.surface" borderWidth="1px" borderColor="border.subtle" borderRadius="xl" p="5" boxShadow="sm">
      <HStack gap="3">
        <Avatar.Root size="lg" bg={c.agency?.logoColor ?? 'ink.200'} color="white">
          <Avatar.Fallback name={c.name} />
        </Avatar.Root>
        <Box minW="0">
          <HStack gap="1">
            <Text fontWeight="600" truncate>{c.name}</Text>
            {c.verified && <BadgeCheck size={16} color="var(--chakra-colors-status-verified)" aria-label={t('badge.verified')} />}
          </HStack>
          <Text fontSize="sm" color="fg.muted" truncate>{c.role}</Text>
          {c.agent && (
            <Link asChild fontSize="sm" color="accent">
              <RouterLink to={path(`/agents/${c.agent.slug}`)}>{t('listing.viewProfile')}</RouterLink>
            </Link>
          )}
        </Box>
      </HStack>
      {c.phone && <PhoneReveal phone={c.phone} />}
      <HStack gap="2" align="flex-start" color="fg.muted" fontSize="xs" bg="bg.subtle" p="3" borderRadius="md">
        <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: 1 }} />
        <Text>{t('listing.contactNote')}</Text>
      </HStack>
    </Stack>
  )
}
