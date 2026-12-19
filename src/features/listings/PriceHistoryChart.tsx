import { Box, Text } from '@chakra-ui/react'
import type { PricePoint } from '../../types'
import { useLocale } from '../../hooks/useLocale'

/** Lightweight SVG step chart — no chart library needed for one series. */
export function PriceHistoryChart({ points }: { points: PricePoint[] }) {
  const { moneyShort, date, money } = useLocale()
  if (points.length < 2) return null
  const W = 600, H = 180, P = { l: 56, r: 16, t: 16, b: 28 }
  const now = Date.now()
  const xs = points.map((p) => new Date(p.date).getTime())
  const x0 = Math.min(...xs), x1 = Math.max(now, ...xs)
  const ys = points.map((p) => p.priceUsd)
  const pad = (Math.max(...ys) - Math.min(...ys)) * 0.3 || Math.max(...ys) * 0.05
  const y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad
  const sx = (t: number) => P.l + ((t - x0) / (x1 - x0 || 1)) * (W - P.l - P.r)
  const sy = (v: number) => P.t + (1 - (v - y0) / (y1 - y0 || 1)) * (H - P.t - P.b)
  let d = `M ${sx(xs[0])} ${sy(ys[0])}`
  for (let i = 1; i < points.length; i++) d += ` H ${sx(xs[i])} V ${sy(ys[i])}`
  d += ` H ${sx(x1)}`
  const ticks = [y0 + (y1 - y0) * 0.15, (y0 + y1) / 2, y1 - (y1 - y0) * 0.15]
  return (
    <Box>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="img" aria-label={points.map((p) => `${date(p.date)}: ${money(p.priceUsd)}`).join('; ')}>
        {ticks.map((v, i) => (
          <g key={i}>
            <line x1={P.l} x2={W - P.r} y1={sy(v)} y2={sy(v)} stroke="#EEEAE3" />
            <text x={P.l - 8} y={sy(v) + 4} textAnchor="end" style={{ fontSize: 11 }} fill="#756E63">{moneyShort(v)}</text>
          </g>
        ))}
        <path d={d} fill="none" stroke="#9C4A31" strokeWidth="2.2" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={sx(xs[i])} cy={sy(p.priceUsd)} r="4.5" fill="#fff" stroke="#9C4A31" strokeWidth="2" />
            <text x={sx(xs[i])} y={H - 8} textAnchor={i === 0 ? 'start' : 'middle'} style={{ fontSize: 11 }} fill="#756E63">{date(p.date)}</text>
          </g>
        ))}
      </svg>
      <Text srOnly>{points.map((p) => `${date(p.date)}: ${money(p.priceUsd)}`).join(', ')}</Text>
    </Box>
  )
}
