interface Attribution {
  fbclid?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  referrer?: string
}

const STORAGE_KEY = 'essence-attribution'

/**
 * Captures fbclid/utm_* on landing and keeps it in sessionStorage for the
 * length of the visit, so whichever page the order is finally placed from —
 * the quick page, a product page, or checkout — the order it produces still
 * carries the campaign that brought the buyer in.
 */
export function useAttribution() {
  function capture() {
    if (import.meta.server) return
    const route = useRoute()
    const existing = sessionStorage.getItem(STORAGE_KEY)
    if (existing) return

    const q = route.query
    const attribution: Attribution = {
      fbclid: typeof q.fbclid === 'string' ? q.fbclid : undefined,
      utmSource: typeof q.utm_source === 'string' ? q.utm_source : undefined,
      utmMedium: typeof q.utm_medium === 'string' ? q.utm_medium : undefined,
      utmCampaign: typeof q.utm_campaign === 'string' ? q.utm_campaign : undefined,
      referrer: document.referrer || undefined,
    }
    const hasAny = Object.values(attribution).some(Boolean)
    if (hasAny) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(attribution))
  }

  function get(): Attribution {
    if (import.meta.server) return {}
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  }

  return { capture, get }
}
