import { useSyncExternalStore } from 'react'
import type { Currency } from '../types'

/**
 * Tiny persistent store (localStorage) for things that legitimately live on the
 * device: chosen currency, guest saved listings and the compare tray.
 * From Release 2 saved listings sync to the `saved_listings` table on login.
 */
function createStore<T>(key: string, initial: T, validate: (v: unknown) => v is T) {
  let state: T = initial
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (validate(parsed)) state = parsed
    }
  } catch {
    /* ignore */
  }
  const listeners = new Set<() => void>()
  const set = (next: T | ((prev: T) => T)) => {
    state = typeof next === 'function' ? (next as (p: T) => T)(state) : next
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {
      /* ignore */
    }
    listeners.forEach((l) => l())
  }
  const subscribe = (l: () => void) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }
  const get = () => state
  return { get, set, subscribe }
}

const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')
const isCurrency = (v: unknown): v is Currency => v === 'USD' || v === 'AMD'

export const currencyStore = createStore<Currency>('tunik.currency', 'USD', isCurrency)
export const savedStore = createStore<string[]>('tunik.saved', [], isStringArray)
export const compareStore = createStore<string[]>('tunik.compare', [], isStringArray)

export const COMPARE_LIMIT = 4

export function useCurrency() {
  const currency = useSyncExternalStore(currencyStore.subscribe, currencyStore.get)
  return [currency, currencyStore.set] as const
}

export function useSaved() {
  const ids = useSyncExternalStore(savedStore.subscribe, savedStore.get)
  const toggle = (id: string) => savedStore.set((p) => (p.includes(id) ? p.filter((x) => x !== id) : [id, ...p]))
  const clear = () => savedStore.set([])
  return { ids, has: (id: string) => ids.includes(id), toggle, clear }
}

export function useCompare() {
  const ids = useSyncExternalStore(compareStore.subscribe, compareStore.get)
  /** Returns false when the limit is reached */
  const toggle = (id: string): boolean => {
    const cur = compareStore.get()
    if (cur.includes(id)) {
      compareStore.set(cur.filter((x) => x !== id))
      return true
    }
    if (cur.length >= COMPARE_LIMIT) return false
    compareStore.set([...cur, id])
    return true
  }
  const remove = (id: string) => compareStore.set((p) => p.filter((x) => x !== id))
  const clear = () => compareStore.set([])
  return { ids, has: (id: string) => ids.includes(id), toggle, remove, clear }
}
