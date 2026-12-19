export interface MortgageInput {
  price: number
  downPayment: number
  annualRatePct: number
  years: number
}

export interface MortgageResult {
  loan: number
  monthly: number
  totalPaid: number
  totalInterest: number
}

/** Standard annuity formula. Returns zeros for invalid input. */
export function calculateMortgage({ price, downPayment, annualRatePct, years }: MortgageInput): MortgageResult {
  const loan = Math.max(0, price - downPayment)
  const n = Math.round(years * 12)
  if (loan <= 0 || n <= 0) return { loan: Math.max(0, loan), monthly: 0, totalPaid: 0, totalInterest: 0 }
  const r = annualRatePct / 100 / 12
  const monthly = r === 0 ? loan / n : (loan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
  const totalPaid = monthly * n
  return { loan, monthly, totalPaid, totalInterest: totalPaid - loan }
}
