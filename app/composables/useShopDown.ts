interface PageRequest { error: Ref<any>; refresh: () => Promise<unknown> }

/** True for "the server or database failed", false for "there is no such thing" (404). */
export const isOutage = (error: any) => !!error && (error.statusCode ?? 500) >= 500

/**
 * For pages that can still be shown when the database cannot be reached.
 * The half-empty page is never cached, and the browser asks again a few times.
 */
export function useShopDown(...requests: PageRequest[]) {
  const down = computed(() => requests.some((r) => isOutage(r.error.value)))

  if (import.meta.server && down.value) {
    const event = useRequestEvent()
    if (event) {
      setResponseStatus(event, 503)
      event.node.res.setHeader('Cache-Control', 'no-store')
    }
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  let triesLeft = 3
  function retryLater() {
    if (!down.value || !triesLeft--) return
    timer = setTimeout(async () => {
      await Promise.all(requests.filter((r) => isOutage(r.error.value)).map((r) => r.refresh()))
      retryLater()
    }, 4000)
  }
  onMounted(retryLater)
  onUnmounted(() => clearTimeout(timer))

  return down
}
