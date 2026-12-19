import { Button, IconButton } from '@chakra-ui/react'
import { Heart, Scale } from 'lucide-react'
import { useCompare, useSaved } from '../../hooks/useStore'
import { useLocale } from '../../hooks/useLocale'
import { toaster } from '../../components/common/toaster'

export function SaveButton({ id, variant = 'icon' }: { id: string; variant?: 'icon' | 'full' }) {
  const { has, toggle } = useSaved()
  const { t } = useLocale()
  const saved = has(id)
  const icon = <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
  const onClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggle(id)
  }
  if (variant === 'full')
    return (
      <Button variant="outline" onClick={onClick} aria-pressed={saved} color={saved ? 'accent' : undefined}>
        {icon}
        {saved ? t('listing.saved') : t('listing.save')}
      </Button>
    )
  return (
    <IconButton
      aria-label={saved ? t('listing.saved') : t('listing.save')}
      aria-pressed={saved}
      onClick={onClick}
      size="sm"
      borderRadius="full"
      bg="rgba(255,255,255,0.94)"
      color={saved ? 'accent' : 'ink.800'}
      _hover={{ bg: 'white', transform: 'scale(1.06)' }}
      transition="transform .15s ease"
      boxShadow="sm"
    >
      {icon}
    </IconButton>
  )
}

export function CompareButton({ id, size = 'sm' }: { id: string; size?: 'sm' | 'md' }) {
  const { has, toggle } = useCompare()
  const { t } = useLocale()
  const active = has(id)
  return (
    <Button
      size={size}
      variant={active ? 'subtle' : 'outline'}
      colorPalette={active ? 'tuff' : undefined}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (!toggle(id)) toaster.create({ title: t('compare.limit') })
      }}
    >
      <Scale size={16} />
      {active ? t('listing.compareRemove') : t('listing.compareAdd')}
    </Button>
  )
}
