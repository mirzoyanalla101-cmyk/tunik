import { describe, expect, it } from 'vitest'
import en from '../i18n/locales/en'
import hy from '../i18n/locales/hy'
import ru from '../i18n/locales/ru'

/** Flatten keys, normalising plural suffixes so each language may have its own plural forms. */
function keys(obj: object, prefix = ''): Set<string> {
  const out = new Set<string>()
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix + k.replace(/_(one|few|many|other)$/, '')
    if (v && typeof v === 'object') keys(v, key + '.').forEach((x) => out.add(x))
    else out.add(key)
  }
  return out
}

describe('translations', () => {
  const ref = keys(en)
  for (const [name, dict] of Object.entries({ hy, ru })) {
    it(`${name} has every English key and no extras`, () => {
      const k = keys(dict)
      expect([...ref].filter((x) => !k.has(x))).toEqual([])
      expect([...k].filter((x) => !ref.has(x))).toEqual([])
    })
  }
})
