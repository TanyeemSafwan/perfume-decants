<script setup lang="ts">
const config = useRuntimeConfig().public
const year = new Date().getFullYear()

const columns = [
  { title: 'Shop', links: [{ label: 'All perfumes', to: '/perfumes' }, { label: 'Quick order', to: '/order' }, { label: 'Your bag', to: '/cart' }] },
  { title: 'Help', links: [{ label: 'Track an order', to: '/track' }, { label: 'FAQ', to: '/p/faq' }, { label: 'Returns', to: '/p/returns' }, { label: 'Contact', to: '/p/contact' }] },
  { title: 'Company', links: [{ label: 'About us', to: '/p/about' }, { label: 'Privacy policy', to: '/p/privacy' }] },
]
</script>

<template>
  <footer class="mt-auto bg-ink text-white">
    <div class="mx-auto grid max-w-6xl grid-cols-2 gap-10 px-4 py-16 sm:px-6 md:grid-cols-[2fr_1fr_1fr_1fr]">
      <div class="col-span-2 md:col-span-1">
        <p class="font-display text-2xl">{{ config.storeName }}</p>
        <p class="mt-3 max-w-xs text-sm text-white/65">Authentic perfume decants, filled by hand and delivered across Bangladesh. Cash on Delivery.</p>
        <div class="mt-5 space-y-2 text-sm">
          <a :href="`tel:${config.storePhone}`" class="flex items-center gap-2 hover:underline"><Icon name="lucide:phone" class="size-4" /> {{ config.storePhone }}</a>
          <a v-if="config.messengerUrl" :href="config.messengerUrl" target="_blank" rel="noopener" class="flex items-center gap-2 hover:underline"><Icon name="lucide:message-circle" class="size-4" /> Message us on Messenger</a>
        </div>
      </div>
      <nav v-for="c in columns" :key="c.title" :aria-label="c.title">
        <p class="text-sm font-semibold">{{ c.title }}</p>
        <ul class="mt-4 space-y-3 text-sm text-white/65">
          <li v-for="l in c.links" :key="l.to"><NuxtLink :to="l.to" class="hover:text-white">{{ l.label }}</NuxtLink></li>
        </ul>
      </nav>
    </div>
    <div class="border-t border-white/15">
      <div class="mx-auto flex max-w-6xl flex-col gap-2 px-4 pb-28 pt-5 text-xs text-white/50 sm:flex-row sm:justify-between sm:px-6 sm:pb-5 sm:pr-24">
        <p>&copy; {{ year }} {{ config.storeName }}</p>
        <p>Photos: Unsplash, and Shixart1985 via Wikimedia Commons (CC BY 2.0)</p>
      </div>
    </div>
  </footer>
</template>
