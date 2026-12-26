<script setup lang="ts">
const open = defineModel<boolean>({ required: true })
const config = useRuntimeConfig().public
const shop = [
  { label: 'All perfumes', to: '/perfumes' },
  { label: 'For men', to: '/perfumes?gender=men' },
  { label: 'For women', to: '/perfumes?gender=women' },
  { label: 'Unisex', to: '/perfumes?gender=unisex' },
  { label: 'Quick order', to: '/order' },
]
const help = [
  { label: 'Track an order', to: '/track' },
  { label: 'Common questions', to: '/p/faq' },
  { label: 'About us', to: '/p/about' },
]
</script>

<template>
  <AppSheet v-model="open" title="Menu" side="right">
    <nav class="flex flex-col px-6 pb-8 pt-3">
      <NuxtLink
        v-for="(link, i) in shop" :key="link.to" :to="link.to" class="enter flex min-h-[60px] items-center font-display text-3xl" :style="{ '--i': i }"
        @click="open = false"
      >{{ link.label }}</NuxtLink>
      <div class="enter mt-6 rounded-card bg-surface px-5 py-3" :style="{ '--i': 5 }">
        <NuxtLink v-for="link in help" :key="link.to" :to="link.to" class="flex min-h-[48px] items-center font-medium" @click="open = false">{{ link.label }}</NuxtLink>
        <a v-if="config.messengerUrl" :href="config.messengerUrl" target="_blank" rel="noopener" class="flex min-h-[48px] items-center gap-2 font-medium"><Icon name="lucide:message-circle" class="size-4" /> Message us</a>
        <a :href="`tel:${config.storePhone}`" class="flex min-h-[48px] items-center gap-2 font-medium"><Icon name="lucide:phone" class="size-4" /> {{ config.storePhone }}</a>
      </div>
    </nav>
  </AppSheet>
</template>
