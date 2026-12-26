<script setup lang="ts">
const config = useRuntimeConfig().public
const year = new Date().getFullYear()

const columns = [
  { title: 'Shop', links: [{ label: 'Men', to: '/perfumes?gender=men' }, { label: 'Women', to: '/perfumes?gender=women' }, { label: 'Unisex', to: '/perfumes?gender=unisex' }, { label: 'Quick order', to: '/order' }] },
  { title: 'Help', links: [{ label: 'Track an order', to: '/track' }, { label: 'FAQ', to: '/p/faq' }, { label: 'Returns', to: '/p/returns' }, { label: 'Contact', to: '/p/contact' }] },
  { title: 'Company', links: [{ label: 'About us', to: '/p/about' }, { label: 'Privacy policy', to: '/p/privacy' }] },
]
</script>

<template>
  <footer class="mt-auto bg-cognac text-white">
    <div class="wrap flex flex-col gap-8 py-14 sm:py-20 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h2 class="font-display text-3xl leading-tight sm:text-5xl">Not sure what to try?</h2>
        <p class="mt-4 max-w-md text-white/75">Tell us what you usually wear and we will suggest a few decants.</p>
      </div>
      <div class="flex flex-col gap-3 sm:flex-row">
        <a v-if="config.messengerUrl" :href="config.messengerUrl" target="_blank" rel="noopener" class="inline-flex min-h-[54px] items-center justify-center gap-2 bg-juice px-7 font-semibold text-ink transition-colors hover:bg-white">
          <Icon name="lucide:message-circle" class="size-5" /> Message us
        </a>
        <a :href="`tel:${config.storePhone}`" class="inline-flex min-h-[54px] items-center justify-center gap-2 border border-white/40 px-7 font-semibold transition-colors hover:border-white">
          <Icon name="lucide:phone" class="size-5" /> {{ config.storePhone }}
        </a>
      </div>
    </div>

    <div class="wrap">
      <div class="grid grid-cols-2 gap-10 border-t border-white/20 py-14 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div class="col-span-2 md:col-span-1">
          <p class="font-display text-xl">{{ config.storeName }}</p>
          <p class="mt-3 max-w-xs text-sm text-white/70">Authentic perfume decants, filled by hand and delivered across Bangladesh.</p>
        </div>
        <nav v-for="c in columns" :key="c.title" :aria-label="c.title">
          <p class="font-semibold">{{ c.title }}</p>
          <ul class="mt-3 text-sm text-white/70">
            <li v-for="l in c.links" :key="l.to"><NuxtLink :to="l.to" class="inline-block py-1.5 hover:text-white">{{ l.label }}</NuxtLink></li>
          </ul>
        </nav>
      </div>
      <div class="flex flex-col gap-1 border-t border-white/20 pb-28 pt-5 text-xs text-white/60 sm:flex-row sm:justify-between sm:pb-6 sm:pr-20">
        <p>&copy; {{ year }} {{ config.storeName }}</p>
        <p>Photos: Unsplash</p>
      </div>
    </div>
  </footer>
</template>
