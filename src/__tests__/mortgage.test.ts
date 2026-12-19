import { describe, expect, it } from 'vitest'
import { calculateMortgage } from '../utils/mortgage'

describe('calculateMortgage', () => {
  it('matches the standard annuity formula', () => {
    const r = calculateMortgage({ price: 120000, downPayment: 20000, annualRatePct: 12, years: 20 })
    expect(r.loan).toBe(100000)
    expect(r.monthly).toBeCloseTo(1101.09, 1)
    expect(r.totalInterest).toBeCloseTo(r.monthly * 240 - 100000, 5)
  })
  it('handles a zero interest rate', () => {
    expect(calculateMortgage({ price: 1200, downPayment: 0, annualRatePct: 0, years: 1 }).monthly).toBe(100)
  })
  it('returns zeros when nothing is borrowed', () => {
    expect(calculateMortgage({ price: 100, downPayment: 200, annualRatePct: 10, years: 10 }).monthly).toBe(0)
  })
})
