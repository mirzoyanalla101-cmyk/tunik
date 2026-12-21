/**
 * Loads the Google Maps JavaScript API once, using VITE_GOOGLE_MAPS_API_KEY.
 * If the key is missing, invalid or blocked, the promise rejects and the map
 * falls back to the free CARTO/OpenStreetMap tiles.
 */
export const GOOGLE_MAPS_KEY: string | undefined = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || undefined

let loading: Promise<void> | null = null
const authListeners = new Set<() => void>()

/** Called if Google rejects the key after the script has loaded. */
export function onGoogleAuthFailure(fn: () => void) {
  authListeners.add(fn)
  return () => authListeners.delete(fn)
}

export function loadGoogleMaps(lang = 'en'): Promise<void> {
  if (!GOOGLE_MAPS_KEY) return Promise.reject(new Error('No Google Maps key'))
  const w = window as unknown as { google?: { maps?: unknown }; gm_authFailure?: () => void; __tkGmapsReady?: () => void }
  if (w.google?.maps) return Promise.resolve()
  if (loading) return loading
  loading = new Promise<void>((resolve, reject) => {
    w.gm_authFailure = () => authListeners.forEach((f) => f())
    w.__tkGmapsReady = () => resolve()
    const s = document.createElement('script')
    const params = new URLSearchParams({
      key: GOOGLE_MAPS_KEY,
      callback: '__tkGmapsReady',
      loading: 'async',
      language: lang,
      region: 'AM',
      v: 'weekly',
    })
    s.src = `https://maps.googleapis.com/maps/api/js?${params}`
    s.async = true
    s.onerror = () => {
      loading = null
      reject(new Error('Google Maps failed to load'))
    }
    document.head.appendChild(s)
  })
  return loading
}
