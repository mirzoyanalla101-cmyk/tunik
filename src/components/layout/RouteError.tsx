import { Button, Container, Heading, Stack, Text } from '@chakra-ui/react'
import { isRouteErrorResponse, useRouteError } from 'react-router'
import i18n from '../../i18n'

/** Shown when a page throws or a lazy chunk fails to load (e.g. after a new deploy). */
export function RouteError() {
  const err = useRouteError()
  if (import.meta.env.DEV) console.error(err)
  const notFound = isRouteErrorResponse(err) && err.status === 404
  return (
    <Container maxW="xl" py="24" textAlign="center">
      <Stack gap="4" align="center">
        <Heading as="h1" textStyle="h2">{i18n.t(notFound ? 'errors.notFoundTitle' : 'errors.genericTitle')}</Heading>
        <Text color="fg.muted">{i18n.t(notFound ? 'errors.notFoundText' : 'errors.genericText')}</Text>
        <Button colorPalette="tuff" onClick={() => window.location.reload()}>{i18n.t('errors.reload')}</Button>
      </Stack>
    </Container>
  )
}
