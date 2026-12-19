import { describe, expect, it } from 'vitest'
import { convertFromUsd, convertToUsd, formatMoney, formatMoneyShort, pricePerM2 } from '../utils/money'

describe('currency', () => {
  it('converts USD ↔ AMD with a given rate', () => {
    expect(convertFromUsd(100, 'AMD', 400)).toBe(40000)
    expect(convertToUsd(40000, 'AMD', 400)).toBe(100)
    expect(convertFromUsd(100, 'USD', 400)).toBe(100)
  })
  it('formats prices for each currency', () => {
    expect(formatMoney(185000, 'USD', 'en')).toBe('$185,000')
    expect(formatMoney(1000, 'AMD', 'en', 400)).toBe('400,000 ֏')
  })
  it('formats compact marker labels', () => {
    expect(formatMoneyShort(185000, 'USD')).toBe('$185K')
    expect(formatMoneyShort(1250000, 'USD')).toBe('$1.3M')
    expect(formatMoneyShort(950, 'USD')).toBe('$950')
    expect(formatMoneyShort(185000, 'AMD', 400)).toBe('74M ֏')
  })
  it('computes price per m² safely', () => {
    expect(pricePerM2(100000, 50)).toBe(2000)
    expect(pricePerM2(100000, 0)).toBe(0)
  })
})
