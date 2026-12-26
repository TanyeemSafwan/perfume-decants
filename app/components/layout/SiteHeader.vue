<script setup lang="ts">
const config = useRuntimeConfig().public
const cart = useCartStore()
const bag = useCartSheetState()
const menuOpen = ref(false)

const links = [
  { label: 'Perfumes', to: '/perfumes' },
  { label: 'Quick order', to: '/order' },
  { label: 'Track order', to: '/track' },
  { label: 'About', to: '/p/about' },
]
</script>

<template>
  <header class="sticky top-5 z-40 mx-5 mt-5 sm:mx-auto sm:w-[calc(100%-2.5rem)] sm:max-w-[72rem]">
    <div class="relative flex h-[60px] items-center overflow-hidden rounded-full bg-white/90 pl-6 pr-2 shadow-[0_6px_28px_-10px_#22130a4d] ring-1 ring-ink/5 backdrop-blur-xl">
      <NuxtLink to="/" class="whitespace-nowrap font-display text-lg leading-none">{{ config.storeName }}</NuxtLink>

      <nav class="absolute left-1/2 hidden -translate-x-1/2 gap-1 lg:flex" aria-label="Main">
        <NuxtLink
          v-for="link in links" :key="link.to" :to="link.to"
          class="press flex min-h-[42px] items-center rounded-full px-4 text-sm font-medium hover:bg-surface" active-class="!bg-surface-raised"
        >{{ link.label }}</NuxtLink>
      </nav>

      <div class="ml-auto flex items-center gap-1">
        <HeaderSearch />
        <a
          v-if="config.messengerUrl" :href="config.messengerUrl" target="_blank" rel="noopener" aria-label="Message us on Messenger"
          class="press mr-1 hidden size-11 items-center justify-center rounded-full hover:bg-surface lg:flex"
        ><Icon name="lucide:message-circle" class="size-5" /></a>
        <button type="button" class="press hidden h-11 items-center gap-2 rounded-full bg-ink pl-5 pr-2 text-sm font-semibold text-white hover:bg-gold-soft lg:flex" @click="bag.open()">
          Bag
          <span class="flex h-7 min-w-7 items-center justify-center rounded-full bg-juice px-2 text-ink"><ClientOnly><span :key="cart.itemCount" class="pop">{{ cart.itemCount }}</span><template #fallback>0</template></ClientOnly></span>
        </button>
        <button type="button" aria-label="Open menu" :aria-expanded="menuOpen" class="press flex size-11 items-center justify-center rounded-full bg-surface lg:hidden" @click="menuOpen = true">
          <Icon name="lucide:menu" class="size-5" />
        </button>
      </div>
    </div>
  </header>

  <MobileNav v-model="menuOpen" />
  <CartSheet />
</template>
