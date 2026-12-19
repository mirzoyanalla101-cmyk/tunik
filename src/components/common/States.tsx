import { Box, Button, Heading, Stack, Text } from '@chakra-ui/react'
import type { ReactNode } from 'react'
import { AlertTriangle, SearchX } from 'lucide-react'

interface Props {
  title: string
  text?: string
  action?: ReactNode
  icon?: ReactNode
}

export function EmptyState({ title, text, action, icon }: Props) {
  return (
    <Stack align="center" textAlign="center" gap="3" py="16" px="6" borderWidth="1px" borderStyle="dashed" borderColor="border.strong" borderRadius="xl" bg="bg.surface">
      <Box color="fg.subtle" aria-hidden>{icon ?? <SearchX size={32} strokeWidth={1.5} />}</Box>
      <Heading as="h2" textStyle="h3">{title}</Heading>
      {text && <Text color="fg.muted" maxW="md">{text}</Text>}
      {action}
    </Stack>
  )
}

export function ErrorState({ title, text, onRetry, retryLabel }: { title: string; text?: string; onRetry?: () => void; retryLabel?: string }) {
  return (
    <Stack role="alert" align="center" textAlign="center" gap="3" py="16" px="6" borderWidth="1px" borderColor="red.200" borderRadius="xl" bg="red.50">
      <Box color="error" aria-hidden><AlertTriangle size={32} strokeWidth={1.5} /></Box>
      <Heading as="h2" textStyle="h3">{title}</Heading>
      {text && <Text color="fg.muted">{text}</Text>}
      {onRetry && <Button variant="outline" onClick={onRetry}>{retryLabel}</Button>}
    </Stack>
  )
}
