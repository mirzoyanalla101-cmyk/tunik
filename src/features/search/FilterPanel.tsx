import { Box, Button, Checkbox, Flex, HStack, Input, NativeSelect, SimpleGrid, Stack, Text, Wrap } from '@chakra-ui/react'
import type { ReactNode } from 'react'
import type { Amenity, BuildingType, Condition, PropertyType, SearchFilters } from '../../types'
import { useLocale } from '../../hooks/useLocale'
import { cities, districtsOfCity } from '../../data/locations'
import { AMENITIES, BUILDING_TYPES, CONDITIONS, PROPERTY_TYPES, ROOM_OPTIONS } from './filters'

interface Props {
  value: SearchFilters
  onChange: (next: SearchFilters) => void
}

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <Button
      size="sm"
      variant={active ? 'solid' : 'outline'}
      colorPalette={active ? 'ink' : undefined}
      aria-pressed={active}
      onClick={onClick}
      fontWeight="500"
      borderRadius="full"
      bg={active ? undefined : 'bg.surface'}
    >
      {children}
    </Button>
  )
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack as="fieldset" gap="3" py="5" borderBottomWidth="1px" borderColor="border.subtle">
      <Text as="legend" fontWeight="600" fontSize="sm" mb="3">
        {label}
      </Text>
      {children}
    </Stack>
  )
}

function Range({ min, max, onMin, onMax, labels, unit }: { min?: number; max?: number; onMin: (v?: number) => void; onMax: (v?: number) => void; labels: [string, string]; unit?: string }) {
  const parse = (s: string) => (s === '' ? undefined : Math.max(0, Number(s)))
  return (
    <HStack gap="2">
      <Input type="number" inputMode="numeric" min={0} placeholder={labels[0]} aria-label={labels[0]} value={min ?? ''} onChange={(e) => onMin(parse(e.target.value))} bg="bg.surface" />
      <Text color="fg.subtle" aria-hidden>
        –
      </Text>
      <Input type="number" inputMode="numeric" min={0} placeholder={labels[1]} aria-label={labels[1]} value={max ?? ''} onChange={(e) => onMax(parse(e.target.value))} bg="bg.surface" />
      {unit && (
        <Text color="fg.muted" fontSize="sm" minW="8">
          {unit}
        </Text>
      )}
    </HStack>
  )
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <Checkbox.Root checked={checked} onCheckedChange={(e) => onChange(!!e.checked)} size="sm" colorPalette="ink">
      <Checkbox.HiddenInput />
      <Checkbox.Control />
      <Checkbox.Label fontWeight="400">{children}</Checkbox.Label>
    </Checkbox.Root>
  )
}

/** Full filter form. Used inside the filter drawer on every screen size. */
export function FilterPanel({ value: f, onChange }: Props) {
  const { t, l } = useLocale()
  const set = (patch: Partial<SearchFilters>) => onChange({ ...f, ...patch, page: 1 })
  const showRooms = !f.types.length || f.types.some((x) => x === 'apartment' || x === 'house')
  const showFloor = !f.types.length || f.types.some((x) => x === 'apartment' || x === 'commercial')
  const showBuilding = !f.types.length || !f.types.every((x) => x === 'land')

  return (
    <Box>
      <Group label={t('search.propertyType')}>
        <Wrap gap="2">
          {PROPERTY_TYPES.map((p: PropertyType) => (
            <Chip key={p} active={f.types.includes(p)} onClick={() => set({ types: toggle(f.types, p) })}>
              {t(`type.${p}`)}
            </Chip>
          ))}
        </Wrap>
      </Group>

      <Group label={t('search.location')}>
        <NativeSelect.Root size="md">
          <NativeSelect.Field
            aria-label={t('search.city')}
            value={f.city ?? ''}
            onChange={(e) => set({ city: e.target.value || undefined, districts: [] })}
            bg="bg.surface"
          >
            <option value="">{t('search.anyCity')}</option>
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {l(c.name)}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
        {f.city && districtsOfCity(f.city).length > 1 && (
          <Wrap gap="2" aria-label={t('search.districts')}>
            {districtsOfCity(f.city).map((d) => (
              <Chip key={d.slug} active={f.districts.includes(d.slug)} onClick={() => set({ districts: toggle(f.districts, d.slug) })}>
                {l(d.name)}
              </Chip>
            ))}
          </Wrap>
        )}
      </Group>

      <Group label={`${t('search.price')}, ${f.currency === 'USD' ? '$' : '֏'}`}>
        <Range min={f.priceMin} max={f.priceMax} onMin={(v) => set({ priceMin: v })} onMax={(v) => set({ priceMax: v })} labels={[t('price.from'), t('price.to')]} />
      </Group>

      {showRooms && (
        <Group label={t('search.rooms')}>
          <HStack gap="2">
            {ROOM_OPTIONS.map((r) => (
              <Chip key={r} active={f.rooms.includes(r)} onClick={() => set({ rooms: toggle(f.rooms, r) })}>
                {r === 4 ? '4+' : r}
              </Chip>
            ))}
          </HStack>
        </Group>
      )}

      <Group label={t('search.area')}>
        <Range min={f.areaMin} max={f.areaMax} onMin={(v) => set({ areaMin: v })} onMax={(v) => set({ areaMax: v })} labels={[t('search.min'), t('search.max')]} unit={t('units.m2')} />
      </Group>

      {showFloor && (
        <Group label={t('search.floor')}>
          <Range min={f.floorMin} max={f.floorMax} onMin={(v) => set({ floorMin: v })} onMax={(v) => set({ floorMax: v })} labels={[t('search.min'), t('search.max')]} />
          <Flex gap="5" wrap="wrap">
            <Check checked={!!f.notFirstFloor} onChange={(v) => set({ notFirstFloor: v || undefined })}>{t('search.notFirst')}</Check>
            <Check checked={!!f.notLastFloor} onChange={(v) => set({ notLastFloor: v || undefined })}>{t('search.notLast')}</Check>
          </Flex>
        </Group>
      )}

      {showBuilding && (
        <Group label={t('search.buildingType')}>
          <Wrap gap="2">
            {BUILDING_TYPES.map((b: BuildingType) => (
              <Chip key={b} active={f.buildingTypes.includes(b)} onClick={() => set({ buildingTypes: toggle(f.buildingTypes, b) })}>
                {t(`building.${b}`)}
              </Chip>
            ))}
          </Wrap>
        </Group>
      )}

      {showBuilding && (
        <Group label={t('search.condition')}>
          <Wrap gap="2">
            {CONDITIONS.map((c: Condition) => (
              <Chip key={c} active={f.conditions.includes(c)} onClick={() => set({ conditions: toggle(f.conditions, c) })}>
                {t(`condition.${c}`)}
              </Chip>
            ))}
          </Wrap>
        </Group>
      )}

      <Group label={t('search.amenities')}>
        <SimpleGrid columns={2} gap="3">
          {AMENITIES.map((a: Amenity) => (
            <Check key={a} checked={f.amenities.includes(a)} onChange={() => set({ amenities: toggle(f.amenities, a) })}>
              {t(`amenity.${a}`)}
            </Check>
          ))}
        </SimpleGrid>
      </Group>

      <Group label={t('search.keyword')}>
        <Input value={f.q ?? ''} onChange={(e) => set({ q: e.target.value || undefined })} placeholder={t('home.searchPlaceholder')} bg="bg.surface" maxLength={80} />
      </Group>
    </Box>
  )
}
