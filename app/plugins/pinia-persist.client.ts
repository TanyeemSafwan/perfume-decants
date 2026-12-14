/**
 * Restores the cart from localStorage AFTER the app has mounted and hydrated,
 * not before. A library like pinia-plugin-persistedstate restores state as
 * soon as a store is created — which is before Vue's first client render —
 * so the client's hydration pass sees a different cart than the server did
 * and Vue logs a hydration mismatch on every cart-dependent node. Restoring
 * in `app:mounted` guarantees hydration always sees the same (empty) cart
 * the server rendered, and the "real" cart appears a moment later as an
 * ordinary, warning-free reactive update.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const STORAGE_KEY = 'essence-cart'

  nuxtApp.hooks.hook('app:mounted', () => {
    const cart = useCartStore()

    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed?.lines)) cart.lines = parsed.lines
      }
    } catch {
      // Corrupt or inaccessible storage — start with an empty cart.
    }

    watch(() => cart.lines, (lines) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines }))
      } catch {
        // Storage full or unavailable (e.g. private browsing) — cart still
        // works for the session, it just won't survive a reload.
      }
    }, { deep: true })
  })
})
