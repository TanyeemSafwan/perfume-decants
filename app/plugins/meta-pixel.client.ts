export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig().public
  if (!config.metaPixelId) return

  const w = window as any
  if (w.fbq) return

  const n: any = (w.fbq = function (...args: any[]) {
    n.callMethod ? n.callMethod(...args) : n.queue.push(args)
  })
  n.push = n
  n.loaded = true
  n.version = '2.0'
  n.queue = []

  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(script)

  w.fbq('init', config.metaPixelId)
  w.fbq('track', 'PageView')
})
