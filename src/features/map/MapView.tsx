import 'leaflet/dist/leaflet.css'
import './map.css'
import L from 'leaflet'
import { Circle, MapContainer, Marker, Polygon, Polyline, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Listing } from '../../types'
import { formatMoneyShort } from '../../utils/money'
import type { Currency } from '../../types'
import { useTranslation } from 'react-i18next'
import GoogleBaseLayer, { type GoogleMapType } from './GoogleBaseLayer'
import { GOOGLE_MAPS_KEY, loadGoogleMaps, onGoogleAuthFailure } from './googleMaps'

/**
 * Basemap: CARTO "Positron" (OpenStreetMap data). Calm, low-contrast, good
 * street coverage for Armenia, free for low traffic with attribution.
 * Production: switch to a keyed provider (MapTiler) via VITE_MAP_TILE_URL,
 * restricted to our domains. See PLAN.md → Maps.
 */
const TILE_URL = import.meta.env.VITE_MAP_TILE_URL ?? 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
/** Free satellite imagery (no key) + street/place labels on top. */
const SAT_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
const SAT_ATTRIBUTION = 'Imagery &copy; Esri, Maxar, Earthstar Geographics'
const SAT_LABELS_URL = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png'

export type LatLng = [number, number]

export interface MapViewProps {
  points: Listing[]
  currency: Currency
  center: LatLng
  zoom: number
  highlightedId?: string | null
  polygon?: LatLng[]
  drawing?: boolean
  draft?: LatLng[]
  onDraftPoint?: (p: LatLng) => void
  onViewChange?: (bbox: [number, number, number, number], center: LatLng, zoom: number, byUser: boolean) => void
  renderPopup?: (l: Listing) => React.ReactNode
  /** Single-listing mode: show an approximate-area circle or exact pin */
  single?: { point: LatLng; exact: boolean }
  fitToPoints?: boolean
  height?: string | number
  ariaLabel: string
}

/** Google Maps when VITE_GOOGLE_MAPS_API_KEY is set and valid; otherwise CARTO/OpenStreetMap. */
function useBaseMap() {
  const { i18n } = useTranslation()
  const [status, setStatus] = useState<'loading' | 'google' | 'fallback'>(GOOGLE_MAPS_KEY ? 'loading' : 'fallback')
  const [type, setType] = useState<GoogleMapType>('roadmap')
  useEffect(() => {
    if (!GOOGLE_MAPS_KEY) return
    let alive = true
    loadGoogleMaps((i18n.language || 'en').slice(0, 2)).then(
      () => alive && setStatus('google'),
      () => alive && setStatus('fallback'),
    )
    const off = onGoogleAuthFailure(() => alive && setStatus('fallback'))
    return () => {
      alive = false
      off()
    }
  }, [])
  return { status, type, setType }
}

export default function MapView(p: MapViewProps) {
  const { t } = useTranslation()
  const base = useBaseMap()
  return (
    <div style={{ height: p.height ?? '100%', width: '100%', position: 'relative' }} aria-label={p.ariaLabel} role="region">
      <MapContainer
        center={p.center}
        zoom={p.zoom}
        scrollWheelZoom={!p.single}
        style={{ height: '100%', width: '100%', borderRadius: 'inherit' }}
        zoomControl={false}
        attributionControl
      >
        {base.status === 'google' && <GoogleBaseLayer type={base.type} />}
        {base.status === 'fallback' && base.type === 'roadmap' && (
          <TileLayer key="road" url={TILE_URL} attribution={ATTRIBUTION} subdomains="abcd" maxZoom={19} />
        )}
        {base.status === 'fallback' && base.type === 'hybrid' && (
          <>
            <TileLayer key="sat" url={SAT_URL} attribution={SAT_ATTRIBUTION} maxZoom={19} maxNativeZoom={18} />
            <TileLayer key="sat-labels" url={SAT_LABELS_URL} attribution={ATTRIBUTION} subdomains="abcd" maxZoom={19} />
          </>
        )}
        <ZoomControl />
        {p.single ? (
          p.single.exact ? (
            <Marker position={p.single.point} icon={pinIcon} />
          ) : (
            <Circle center={p.single.point} radius={260} pathOptions={{ color: '#9C4A31', weight: 1.5, fillColor: '#B85E41', fillOpacity: 0.16 }} />
          )
        ) : (
          <>
            <ClusteredMarkers {...p} />
            <ViewWatcher onViewChange={p.onViewChange} />
            {p.fitToPoints && <FitPoints points={p.points} />}
          </>
        )}
        {p.polygon && p.polygon.length >= 3 && !p.drawing && (
          <Polygon positions={p.polygon} pathOptions={{ color: '#9C4A31', weight: 2, fillOpacity: 0.06, dashArray: '6 4' }} />
        )}
        {p.drawing && <DrawLayer draft={p.draft ?? []} onPoint={p.onDraftPoint} />}
      </MapContainer>
      {base.status !== 'loading' && (
        <div className="tk-maptype" role="group" aria-label={t('map.type')}>
          {(['roadmap', 'hybrid'] as const).map((ty) => (
            <button key={ty} type="button" aria-pressed={base.type === ty} onClick={() => base.setType(ty)}>
              {ty === 'roadmap' ? t('map.road') : t('map.satellite')}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const pinIcon = L.divIcon({
  className: '',
  html: '<div class="tk-pin"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 22],
})

function ZoomControl() {
  const map = useMap()
  useEffect(() => {
    const c = L.control.zoom({ position: 'bottomright' })
    c.addTo(map)
    return () => {
      c.remove()
    }
  }, [map])
  return null
}

/** Reports bbox after the map moves; `byUser` is true only after real user input (drag, wheel, touch, keys, zoom buttons). */
function ViewWatcher({ onViewChange }: { onViewChange?: MapViewProps['onViewChange'] }) {
  const userMoved = useRef(false)
  const map = useMapEvents({
    moveend: () => {
      const b = map.getBounds()
      const c = map.getCenter()
      onViewChange?.([b.getSouth(), b.getWest(), b.getNorth(), b.getEast()], [c.lat, c.lng], map.getZoom(), userMoved.current)
      userMoved.current = false
    },
  })
  useEffect(() => {
    const el = map.getContainer()
    const mark = () => (userMoved.current = true)
    const evts = ['pointerdown', 'wheel', 'touchstart', 'keydown'] as const
    evts.forEach((e) => el.addEventListener(e, mark, { passive: true }))
    return () => evts.forEach((e) => el.removeEventListener(e, mark))
  }, [map])
  return null
}

function FitPoints({ points }: { points: Listing[] }) {
  const map = useMap()
  const key = points.map((p) => p.id).join(',')
  useEffect(() => {
    if (!points.length) return
    const b = L.latLngBounds(points.map((p) => p.approxLocation))
    map.fitBounds(b, { padding: [40, 40], maxZoom: 15 })
  }, [key, map])
  return null
}

interface Cluster {
  id: string
  center: LatLng
  items: Listing[]
}

/** Simple screen-space grid clustering: fast and dependency-free for a few thousand points. */
function ClusteredMarkers({ points, currency, highlightedId, renderPopup }: MapViewProps) {
  const map = useMap()
  const [zoom, setZoom] = useState(map.getZoom())
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) })

  const clusters = useMemo<Cluster[]>(() => {
    if (zoom >= 15) return points.map((l) => ({ id: l.id, center: l.approxLocation, items: [l] }))
    // Greedy distance clustering in screen space: no two markers closer than RADIUS px
    const RADIUS = 46
    const groups: { x: number; y: number; items: Listing[] }[] = []
    for (const l of points) {
      const pt = map.project(l.approxLocation, zoom)
      const g = groups.find((c) => Math.abs(c.x - pt.x) < RADIUS && Math.abs(c.y - pt.y) < RADIUS)
      if (g) {
        g.items.push(l)
        g.x += (pt.x - g.x) / g.items.length
        g.y += (pt.y - g.y) / g.items.length
      } else groups.push({ x: pt.x, y: pt.y, items: [l] })
    }
    return groups.map((g) => ({
      id: g.items.length === 1 ? g.items[0].id : `c${g.items[0].id}-${g.items.length}`,
      center: g.items.length === 1 ? g.items[0].approxLocation : (() => { const ll = map.unproject([g.x, g.y], zoom); return [ll.lat, ll.lng] as LatLng })(),
      items: g.items,
    }))
  }, [points, zoom, map])

  return (
    <>
      {clusters.map((c) =>
        c.items.length === 1 ? (
          <Marker
            key={c.id}
            position={c.center}
            icon={priceIcon(formatMoneyShort(c.items[0].priceUsd, currency), c.items[0].id === highlightedId, c.items[0].promoted)}
            zIndexOffset={c.items[0].id === highlightedId ? 1000 : 0}
            keyboard
            title={formatMoneyShort(c.items[0].priceUsd, currency)}
          >
            {renderPopup && (
              <Popup closeButton={false} minWidth={260} maxWidth={280} className="tk-popup" autoPanPadding={[24, 24]}>
                {renderPopup(c.items[0])}
              </Popup>
            )}
          </Marker>
        ) : (
          <Marker
            key={c.id}
            position={c.center}
            icon={clusterIcon(c.items.length, c.items.some((i) => i.id === highlightedId))}
            eventHandlers={{
              click: () => map.flyToBounds(L.latLngBounds(c.items.map((i) => i.approxLocation)), { padding: [60, 60], maxZoom: 16, duration: 0.5 }),
            }}
            title={String(c.items.length)}
          />
        ),
      )}
    </>
  )
}

const priceIcon = (label: string, active: boolean, promoted: boolean) =>
  L.divIcon({
    className: '',
    html: `<div class="tk-price${active ? ' is-active' : ''}${promoted ? ' is-promoted' : ''}">${label}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  })

const clusterIcon = (n: number, active: boolean) => {
  const size = n < 10 ? 34 : n < 50 ? 40 : 48
  return L.divIcon({
    className: '',
    html: `<div class="tk-cluster${active ? ' is-active' : ''}" style="width:${size}px;height:${size}px">${n}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

function DrawLayer({ draft, onPoint }: { draft: LatLng[]; onPoint?: (p: LatLng) => void }) {
  const map = useMap()
  useEffect(() => {
    map.doubleClickZoom.disable()
    map.getContainer().style.cursor = 'crosshair'
    return () => {
      map.doubleClickZoom.enable()
      map.getContainer().style.cursor = ''
    }
  }, [map])
  useMapEvents({ click: (e) => onPoint?.([e.latlng.lat, e.latlng.lng]) })
  return (
    <>
      {draft.length > 1 && <Polyline positions={draft} pathOptions={{ color: '#9C4A31', weight: 2 }} />}
      {draft.length > 2 && <Polygon positions={draft} pathOptions={{ color: '#9C4A31', weight: 0, fillOpacity: 0.08 }} />}
      {draft.map((pt, i) => (
        <Circle key={i} center={pt} radius={18} pathOptions={{ color: '#9C4A31', fillColor: '#fff', fillOpacity: 1, weight: 2 }} />
      ))}
    </>
  )
}
