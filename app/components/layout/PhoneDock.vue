<script setup lang="ts">
/** Phones: the main places, within reach of a thumb. */
const config = useRuntimeConfig().public
const cart = useCartStore()
const bag = useCartSheetState()
const item = 'press flex min-w-0 grow basis-0 flex-col items-center justify-center gap-1 rounded-full text-xs font-medium'
</script>

<template>
  <nav class="fixed inset-x-3 bottom-3 z-30 flex h-[64px] gap-1 rounded-full bg-ink p-1.5 text-white shadow-[0_10px_30px_-8px_#22130a99] lg:hidden" aria-label="Quick links">
    <NuxtLink to="/perfumes" :class="item" active-class="bg-white/15"><Icon name="lucide:layout-grid" class="size-5" />Perfumes</NuxtLink>
    <NuxtLink to="/order" :class="item" active-class="bg-white/15"><Icon name="lucide:zap" class="size-5" />Order</NuxtLink>
    <a v-if="config.messengerUrl" :href="config.messengerUrl" target="_blank" rel="noopener" :class="item"><Icon name="lucide:message-circle" class="size-5" />Message</a>
    <NuxtLink v-else to="/track" :class="item" active-class="bg-white/15"><Icon name="lucide:package-search" class="size-5" />Track</NuxtLink>
    <button type="button" :class="item" class="bg-juice text-ink" @click="bag.open()">
      <span class="flex h-5 items-center gap-1.5">
        <Icon name="lucide:shopping-bag" class="size-5" />
        <ClientOnly><span v-if="cart.itemCount" :key="cart.itemCount" class="pop text-sm font-bold">{{ cart.itemCount }}</span></ClientOnly>
      </span>
      Bag
    </button>
  </nav>
</template>
