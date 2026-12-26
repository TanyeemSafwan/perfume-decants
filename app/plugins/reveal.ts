/**
 * v-reveal: fades a block up the first time it is scrolled to. The value is its
 * place in a row (0, 1, 2…), which staggers neighbours.
 *
 * The server sends everything visible. Only blocks that start below the screen
 * are hidden, once the page is running, so nothing flashes, and nothing stays
 * hidden if the script never loads.
 */
export default defineNuxtPlugin((nuxtApp) => {
  let observer: IntersectionObserver | undefined

  function show(el: HTMLElement) {
    observer?.unobserve(el)
    el.dataset.reveal = 'in'
    // Leave the element as it was, so its own hover styles are not affected.
    setTimeout(() => {
      delete el.dataset.reveal
      el.style.removeProperty('--reveal-delay')
    }, 1000)
  }

  nuxtApp.vueApp.directive<HTMLElement, number | undefined>('reveal', {
    getSSRProps: () => ({}),
    mounted(el, { value = 0 }) {
      if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      // A page opened from a link is about to start at the top, so measure from there.
      const top = el.getBoundingClientRect().top + (nuxtApp.isHydrating ? 0 : window.scrollY)
      if (top < window.innerHeight) return

      observer ??= new IntersectionObserver((entries) => {
        for (const e of entries) if (e.isIntersecting) show(e.target as HTMLElement)
        // The huge top margin counts blocks jumped past (End key, a link down the page) as seen.
      }, { rootMargin: '100000px 0px -8% 0px' })

      el.dataset.reveal = 'wait'
      el.style.setProperty('--reveal-delay', `${value * 70}ms`)
      observer.observe(el)
    },
    unmounted: (el) => observer?.unobserve(el),
  })
})
