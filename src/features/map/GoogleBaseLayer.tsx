import L from 'leaflet'
import 'leaflet.gridlayer.googlemutant'
import { useEffect } from 'react'
import { useMap } from 'react-leaflet'

export type GoogleMapType = 'roadmap' | 'hybrid'

/** Google Maps as a Leaflet base layer, so price pins, clusters and drawing keep working. */
export default function GoogleBaseLayer({ type }: { type: GoogleMapType }) {
  const map = useMap()
  useEffect(() => {
    const factory = (L.gridLayer as unknown as { googleMutant: (o: object) => L.GridLayer }).googleMutant
    const layer = factory({ type, maxZoom: 21 })
    layer.addTo(map)
    layer.bringToBack()
    return () => {
      layer.remove()
    }
  }, [map, type])
  return null
}
