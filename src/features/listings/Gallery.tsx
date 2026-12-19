import { Box, Button, Dialog, Flex, Grid, IconButton, Portal, Text } from '@chakra-ui/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react'
import { SafeImage } from '../../components/common/SafeImage'
import { useLocale } from '../../hooks/useLocale'
import { img } from '../../data/photos'

export function Gallery({ photos, alt }: { photos: string[]; alt: string }) {
  const { t } = useLocale()
  const [open, setOpen] = useState(false)
  const [idx, setIdx] = useState(0)
  const [mobileIdx, setMobileIdx] = useState(0)
  const openAt = (i: number) => {
    setIdx(i)
    setOpen(true)
  }
  const step = useCallback((d: number) => setIdx((i) => (i + d + photos.length) % photos.length), [photos.length])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, step])

  // Touch swipe inside the lightbox
  const touchX = useRef<number | null>(null)

  return (
    <>
      {/* Mobile: swipeable strip */}
      <Box display={{ base: 'block', md: 'none' }} position="relative" mx={{ base: '-4', md: '0' }}>
        <Flex
          overflowX="auto"
          scrollSnapType="x mandatory"
          css={{ scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}
          onScroll={(e) => setMobileIdx(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {photos.map((p, i) => (
            <Box key={p + i} flex="0 0 100%" scrollSnapAlign="start" aspectRatio={4 / 3} as="button" onClick={() => openAt(i)} aria-label={`${alt} — ${i + 1}/${photos.length}`}>
              <SafeImage src={p} alt={i === 0 ? alt : ''} width={800} height={600} eager={i === 0} h="100%" sizes="100vw" />
            </Box>
          ))}
        </Flex>
        <Text position="absolute" bottom="3" right="3" bg="blackAlpha.700" color="white" fontSize="xs" px="2" py="0.5" borderRadius="sm">
          {mobileIdx + 1} / {photos.length}
        </Text>
      </Box>

      {/* Desktop: mosaic */}
      <Grid display={{ base: 'none', md: 'grid' }} templateColumns="2fr 1fr 1fr" templateRows="repeat(2, 1fr)" gap="2" h={{ md: '380px', lg: '460px' }} borderRadius="xl" overflow="hidden" position="relative">
        {photos.slice(0, 5).map((p, i) => (
          <Box
            key={p + i}
            as="button"
            gridRow={i === 0 ? 'span 2' : undefined}
            onClick={() => openAt(i)}
            aria-label={`${alt} — ${i + 1}/${photos.length}`}
            overflow="hidden"
            css={{ '& img': { transition: 'transform .5s ease' }, '&:hover img': { transform: 'scale(1.03)' } }}
          >
            <SafeImage src={p} alt={i === 0 ? alt : ''} width={i === 0 ? 900 : 450} height={i === 0 ? 700 : 340} eager={i === 0} h="100%" sizes={i === 0 ? '50vw' : '25vw'} />
          </Box>
        ))}
        <Button position="absolute" bottom="4" right="4" size="sm" bg="bg.surface" color="fg.default" boxShadow="md" _hover={{ bg: 'bg.subtle' }} onClick={() => openAt(0)}>
          <Images size={15} />
          {t('listing.showAll')} · {t('listing.photos', { count: photos.length })}
        </Button>
      </Grid>

      <Dialog.Root open={open} onOpenChange={(e) => setOpen(e.open)} size="full">
        <Portal>
          <Dialog.Backdrop bg="blackAlpha.900" />
          <Dialog.Positioner>
            <Dialog.Content bg="transparent" boxShadow="none" color="white">
              <Dialog.Title srOnly>{alt}</Dialog.Title>
              <Flex h="100dvh" direction="column">
                <Flex justify="space-between" align="center" p="4">
                  <Text fontSize="sm">{idx + 1} / {photos.length}</Text>
                  <Dialog.CloseTrigger asChild position="static">
                    <IconButton aria-label={t('nav.close')} variant="ghost" color="white" _hover={{ bg: 'whiteAlpha.200' }}><X /></IconButton>
                  </Dialog.CloseTrigger>
                </Flex>
                <Flex
                  flex="1"
                  align="center"
                  justify="center"
                  position="relative"
                  px={{ base: '0', md: '16' }}
                  minH="0"
                  onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
                  onTouchEnd={(e) => {
                    if (touchX.current === null) return
                    const dx = e.changedTouches[0].clientX - touchX.current
                    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1)
                    touchX.current = null
                  }}
                >
                  <img src={img(photos[idx], 1600)} alt={`${alt} — ${idx + 1}`} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  <IconButton aria-label={t('search.prev')} position="absolute" left="3" variant="ghost" color="white" _hover={{ bg: 'whiteAlpha.200' }} onClick={() => step(-1)} display={{ base: 'none', md: 'inline-flex' }}><ChevronLeft /></IconButton>
                  <IconButton aria-label={t('search.next')} position="absolute" right="3" variant="ghost" color="white" _hover={{ bg: 'whiteAlpha.200' }} onClick={() => step(1)} display={{ base: 'none', md: 'inline-flex' }}><ChevronRight /></IconButton>
                </Flex>
                <Flex gap="2" p="4" overflowX="auto" justify={{ md: 'center' }}>
                  {photos.map((p, i) => (
                    <Box key={p + i} as="button" onClick={() => setIdx(i)} flexShrink={0} w="16" h="12" borderRadius="sm" overflow="hidden" opacity={i === idx ? 1 : 0.5} outline={i === idx ? '2px solid white' : undefined} aria-label={`${i + 1}`}>
                      <img src={img(p, 120, 90)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </Box>
                  ))}
                </Flex>
              </Flex>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  )
}
