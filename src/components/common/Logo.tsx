import { HStack, Text } from '@chakra-ui/react'

/** Wordmark: an arch (tuff stone doorway) + "tunik" (Armenian: "little home"). Placeholder brand. */
export function Logo({ inverted }: { inverted?: boolean }) {
  return (
    <HStack gap="2" color={inverted ? 'fg.inverted' : 'fg.default'}>
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <rect width="26" height="26" rx="6" fill="#9C4A31" />
        <path d="M7 20V12.5a6 6 0 0 1 12 0V20" fill="none" stroke="#FAF8F4" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M11 20v-5a2 2 0 0 1 4 0v5" fill="#FAF8F4" />
      </svg>
      <Text as="span" fontFamily="heading" fontSize="xl" fontWeight="600" letterSpacing="-0.02em" lineHeight="1">
        tunik
      </Text>
    </HStack>
  )
}
