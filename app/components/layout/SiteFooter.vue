<script setup lang="ts">
const config = useRuntimeConfig().public
const year = new Date().getFullYear()

const columns = [
  { title: 'Shop', links: [{ label: 'All perfumes', to: '/perfumes' }, { label: 'For men', to: '/perfumes?gender=men' }, { label: 'For women', to: '/perfumes?gender=women' }, { label: 'Quick order', to: '/order' }] },
  { title: 'Help', links: [{ label: 'Track an order', to: '/track' }, { label: 'Common questions', to: '/p/faq' }, { label: 'Returns', to: '/p/returns' }, { label: 'Contact', to: '/p/contact' }] },
  { title: 'Company', links: [{ label: 'About us', to: '/p/about' }, { label: 'Privacy policy', to: '/p/privacy' }] },
]
</script>

<template>
  <!-- Same two-panel layout and colours as the top of the homepage. -->
  <footer class="grid gap-3 p-3 pb-24 lg:grid-cols-[1fr_1.35fr] lg:pb-3">
    <section class="panel flex flex-col justify-between gap-10 bg-paper-gold p-6 sm:p-10">
      <div>
        <h2 class="font-display text-3xl leading-tight text-balance sm:text-4xl">Not sure what to try?</h2>
        <p class="mt-3 max-w-sm">Tell us what you usually wear and we will suggest a few decants.</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <a v-if="config.messengerUrl" :href="config.messengerUrl" target="_blank" rel="noopener" class="press inline-flex min-h-[54px] items-center gap-2 rounded-full bg-ink px-7 font-semibold text-white hover:bg-gold-soft">
          <Icon name="lucide:message-circle" class="size-5" /> Message us
        </a>
        <a :href="`tel:${config.storePhone}`" class="press inline-flex min-h-[54px] items-center gap-2 rounded-full bg-white px-7 font-semibold hover:bg-surface">
          <Icon name="lucide:phone" class="size-5" /> {{ config.storePhone }}
        </a>
      </div>
    </section>

    <div class="panel flex flex-col justify-between gap-12 bg-surface p-6 sm:p-10">
      <div class="grid grid-cols-2 gap-8 sm:grid-cols-3">
        <nav v-for="c in columns" :key="c.title" :aria-label="c.title">
          <p class="font-semibold">{{ c.title }}</p>
          <ul class="mt-2 text-mute-strong">
            <li v-for="l in c.links" :key="l.to"><NuxtLink :to="l.to" class="inline-block py-1.5 hover:text-ink hover:underline hover:underline-offset-4">{{ l.label }}</NuxtLink></li>
          </ul>
        </nav>
      </div>
      <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <NuxtLink to="/" class="font-display text-xl leading-none">{{ config.storeName }}</NuxtLink>
        <p class="text-sm text-mute">&copy; {{ year }}. Photos: Unsplash</p>
      </div>
    </div>
  </footer>
</template>
