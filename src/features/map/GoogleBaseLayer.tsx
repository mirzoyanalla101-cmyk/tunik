import L from 'leaflet'
import { useEffect } from 'react'
import { useMap } from 'react-leaflet'

export type GoogleMapType = 'roadmap' | 'hybrid'

/**
 * Google Maps as a Leaflet base layer, so price pins, clusters and drawing keep working.
 * The plugin expects a global `L`, so it is loaded lazily, only when Google Maps is in use.
 */
export default function GoogleBaseLayer({ type }: { type: GoogleMapType }) {
  const map = useMap()
  useEffect(() => {
    let layer: L.GridLayer | null = null
    let cancelled = false
    ;(window as unknown as { L: typeof L }).L = L
    import('leaflet.gridlayer.googlemutant').then((mod) => {
      if (cancelled) return
      const GoogleMutant = mod.default as new (o: object) => L.GridLayer
      layer = new GoogleMutant({ type, maxZoom: 21 })
      layer.addTo(map)
      layer.bringToBack()
    })
    return () => {
      cancelled = true
      layer?.remove()
    }
  }, [map, type])
  return null
}
