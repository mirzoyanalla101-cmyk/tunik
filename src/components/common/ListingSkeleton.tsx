import { Box, Skeleton, SimpleGrid, Stack } from '@chakra-ui/react'

export function ListingCardSkeleton() {
  return (
    <Box bg="bg.surface" borderRadius="lg" borderWidth="1px" borderColor="border.subtle" overflow="hidden" aria-hidden>
      <Skeleton aspectRatio={1 / 0.68} borderRadius="0" />
      <Stack p="4" gap="2.5">
        <Skeleton h="6" w="45%" />
        <Skeleton h="4" w="70%" />
        <Skeleton h="4" w="90%" />
        <Skeleton h="4" w="50%" />
      </Stack>
    </Box>
  )
}

export function ListingGridSkeleton({ count = 6, columns = { base: 1, sm: 2, lg: 3 } }: { count?: number; columns?: Record<string, number> }) {
  return (
    <SimpleGrid columns={columns} gap="5" aria-busy="true">
      {Array.from({ length: count }, (_, i) => (
        <ListingCardSkeleton key={i} />
      ))}
    </SimpleGrid>
  )
}
