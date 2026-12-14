<script setup lang="ts">
const config = useRuntimeConfig().public
const year = new Date().getFullYear()

const links = [
  { label: 'All perfumes', to: '/perfumes' },
  { label: 'Quick order', to: '/order' },
  { label: 'Track an order', to: '/track' },
  { label: 'About us', to: '/p/about' },
  { label: 'FAQ', to: '/p/faq' },
  { label: 'Returns', to: '/p/returns' },
  { label: 'Privacy', to: '/p/privacy' },
  { label: 'Contact', to: '/p/contact' },
]
</script>

<template>
  <footer class="mt-auto bg-ink text-white">
    <div class="mx-auto max-w-6xl px-4 pb-28 pt-14 sm:px-6">
      <p class="font-display text-[13vw] font-extrabold leading-[0.9] lg:text-[8.5rem]">{{ config.storeName }}</p>
      <nav class="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/20 pt-6 text-sm" aria-label="Footer">
        <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="text-white/80 hover:text-white">{{ l.label }}</NuxtLink>
        <a :href="`tel:${config.storePhone}`" class="text-white/80 hover:text-white">{{ config.storePhone }}</a>
      </nav>
      <p class="mt-6 pr-20 text-xs text-white/50 sm:pr-0">&copy; {{ year }} {{ config.storeName }}. Cash on Delivery across Bangladesh.</p>
    </div>
  </footer>
</template>
