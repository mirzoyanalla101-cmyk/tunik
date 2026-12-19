import { Box, type BoxProps } from '@chakra-ui/react'
import { useState } from 'react'
import { FALLBACK_IMAGE, img } from '../../data/photos'

interface Props extends Omit<BoxProps, 'children'> {
  src: string
  alt: string
  width: number
  height?: number
  eager?: boolean
  sizes?: string
}

/** Lazy, progressively faded-in image with a neutral fallback and responsive srcset. */
export function SafeImage({ src, alt, width, height, eager, sizes, ...rest }: Props) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const ratio = height ? height / width : undefined
  const srcSet = src.includes('images.unsplash.com')
    ? [0.5, 1, 1.5, 2]
        .map((m) => `${img(src, Math.round(width * m), ratio ? Math.round(width * m * ratio) : undefined)} ${Math.round(width * m)}w`)
        .join(', ')
    : undefined
  return (
    <Box position="relative" overflow="hidden" bg="bg.muted" {...rest}>
      <img
        src={failed ? FALLBACK_IMAGE : img(src, width, height)}
        srcSet={failed ? undefined : srcSet}
        sizes={sizes ?? `${width}px`}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          opacity: loaded || failed ? 1 : 0,
          transition: 'opacity .35s ease',
        }}
      />
    </Box>
  )
}
