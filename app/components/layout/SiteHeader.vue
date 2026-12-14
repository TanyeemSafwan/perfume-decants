<script setup lang="ts">
const config = useRuntimeConfig().public
const cart = useCartStore()
const cartOpen = useCartSheetState()
const menuOpen = ref(false)

const navLinks = [
  { label: 'All perfumes', to: '/perfumes' },
  { label: 'Quick order', to: '/order' },
  { label: 'Track order', to: '/track' },
]
</script>

<template>
  <header class="sticky top-0 z-40 h-16 border-b border-line bg-bg/95 backdrop-blur">
    <div class="mx-auto flex h-full max-w-6xl items-center gap-2 px-4 sm:px-6">
      <button
        type="button" aria-label="Open menu" :aria-expanded="menuOpen"
        class="-ml-2 flex size-11 items-center justify-center md:hidden"
        @click="menuOpen = true"
      >
        <Icon name="lucide:menu" class="size-5" />
      </button>

      <NuxtLink to="/" class="font-display text-xl font-extrabold leading-none whitespace-nowrap">{{ config.storeName }}</NuxtLink>

      <nav class="ml-10 hidden gap-7 md:flex" aria-label="Main">
        <NuxtLink
          v-for="link in navLinks" :key="link.to" :to="link.to"
          class="text-sm text-mute-strong hover:text-ink"
          active-class="!text-ink underline underline-offset-8 decoration-ink decoration-2"
        >{{ link.label }}</NuxtLink>
      </nav>

      <NuxtLink to="/order" class="ml-auto hidden rounded-btn bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-gold-soft md:block">Order now</NuxtLink>
      <button type="button" aria-label="Open bag" class="relative ml-auto flex size-11 md:ml-1 items-center justify-center" @click="cartOpen.open()">
        <Icon name="lucide:shopping-bag" class="size-5" />
        <ClientOnly>
          <span
            v-if="cart.itemCount > 0"
            class="absolute right-0 top-1 flex size-4 items-center justify-center rounded-full bg-gold text-xs leading-none text-white"
          >{{ cart.itemCount > 9 ? '9+' : cart.itemCount }}</span>
        </ClientOnly>
      </button>
    </div>
  </header>

  <MobileNav v-model="menuOpen" :links="navLinks" />
  <CartSheet />
</template>
