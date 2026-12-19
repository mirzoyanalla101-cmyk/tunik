/**
 * Schematic floor plans (sample). Labels are areas in m², so the drawing is
 * language-neutral. Real plans will be uploaded images in Release 3.
 */
interface Room { x: number; y: number; w: number; h: number; share: number }

const templates: Record<number, Room[]> = {
  1: [
    { x: 0, y: 0, w: 62, h: 60, share: 0.55 },
    { x: 62, y: 0, w: 38, h: 36, share: 0.2 },
    { x: 62, y: 36, w: 38, h: 24, share: 0.1 },
    { x: 0, y: 60, w: 100, h: 20, share: 0.15 },
  ],
  2: [
    { x: 0, y: 0, w: 55, h: 48, share: 0.32 },
    { x: 55, y: 0, w: 45, h: 48, share: 0.26 },
    { x: 0, y: 48, w: 40, h: 32, share: 0.16 },
    { x: 40, y: 48, w: 24, h: 32, share: 0.08 },
    { x: 64, y: 48, w: 36, h: 32, share: 0.18 },
  ],
  3: [
    { x: 0, y: 0, w: 40, h: 45, share: 0.2 },
    { x: 40, y: 0, w: 32, h: 45, share: 0.16 },
    { x: 72, y: 0, w: 28, h: 45, share: 0.14 },
    { x: 0, y: 45, w: 45, h: 35, share: 0.22 },
    { x: 45, y: 45, w: 22, h: 35, share: 0.08 },
    { x: 67, y: 45, w: 33, h: 35, share: 0.2 },
  ],
  4: [
    { x: 0, y: 0, w: 30, h: 42, share: 0.14 },
    { x: 30, y: 0, w: 26, h: 42, share: 0.12 },
    { x: 56, y: 0, w: 22, h: 42, share: 0.1 },
    { x: 78, y: 0, w: 22, h: 42, share: 0.1 },
    { x: 0, y: 42, w: 46, h: 38, share: 0.24 },
    { x: 46, y: 42, w: 20, h: 38, share: 0.08 },
    { x: 66, y: 42, w: 34, h: 38, share: 0.22 },
  ],
}

export function FloorPlan({ template, area }: { template: number; area: number }) {
  const rooms = templates[template] ?? templates[2]
  return (
    <svg viewBox="-4 -4 108 88" role="img" aria-label={`Floor plan, ${area} m²`} style={{ width: '100%', height: 'auto', maxHeight: 360 }}>
      <rect x="0" y="0" width="100" height="80" fill="#FFFFFF" stroke="#1B1917" strokeWidth="1.6" />
      {rooms.map((r, i) => (
        <g key={i}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={i % 2 ? '#FAF8F4' : '#F5E2D9'} fillOpacity={i % 2 ? 1 : 0.35} stroke="#1B1917" strokeWidth="0.8" />
          <text x={r.x + r.w / 2} y={r.y + r.h / 2 + 1.5} textAnchor="middle" fill="#575249" style={{ fontSize: 4, fontFamily: 'system-ui, sans-serif' }}>
            {(area * r.share).toFixed(1)} m²
          </text>
        </g>
      ))}
      {/* door gaps */}
      <line x1="44" y1="80" x2="54" y2="80" stroke="#FFFFFF" strokeWidth="2.2" />
      <path d="M44 80 A10 10 0 0 1 54 70" fill="none" stroke="#9C9487" strokeWidth="0.5" />
    </svg>
  )
}
