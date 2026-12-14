/**
 * Thin wrapper around the browser-side Meta Pixel. Paired server-side with
 * sendMetaCapiEvent (server/utils/meta-capi.ts) using the same eventId so
 * Meta deduplicates — the pixel alone misses a large share of events inside
 * the Facebook/Instagram in-app browsers this store's traffic arrives
 * through. No-ops when META_PIXEL_ID isn't configured.
 */
export function useMetaPixel() {
  const config = useRuntimeConfig().public

  function track(eventName: string, params: Record<string, unknown> = {}, eventId?: string) {
    if (import.meta.server || !config.metaPixelId) return
    const fbq = (window as any).fbq
    if (typeof fbq !== 'function') return
    fbq('track', eventName, params, eventId ? { eventID: eventId } : undefined)
  }

  return { track }
}
