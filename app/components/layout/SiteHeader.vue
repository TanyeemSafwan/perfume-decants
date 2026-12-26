<script setup lang="ts">
const config = useRuntimeConfig().public
const route = useRoute()
const cart = useCartStore()
const cartOpen = useCartSheetState()
const menuOpen = ref(false)

const shopLinks = [
  { label: 'Men', to: '/perfumes?gender=men', gender: 'men' },
  { label: 'Women', to: '/perfumes?gender=women', gender: 'women' },
  { label: 'Unisex', to: '/perfumes?gender=unisex', gender: 'unisex' },
  { label: 'All perfumes', to: '/perfumes', gender: '' },
]
const helpLinks = [
  { label: 'Quick order', to: '/order' },
  { label: 'Track order', to: '/track' },
]
const isActive = (gender: string) => route.path === '/perfumes' && String(route.query.gender ?? '') === gender
</script>

<template>
  <header class="sticky top-0 z-40 h-16 border-b border-line bg-bg">
    <div class="wrap relative flex h-full items-center">
      <button
        type="button" aria-label="Open menu" :aria-expanded="menuOpen"
        class="-ml-3 flex size-11 items-center justify-center lg:hidden"
        @click="menuOpen = true"
      >
        <Icon name="lucide:menu" class="size-5" />
      </button>

      <NuxtLink to="/" class="whitespace-nowrap font-display text-lg leading-none sm:text-xl">{{ config.storeName }}</NuxtLink>

      <nav class="ml-12 hidden h-full gap-8 lg:flex" aria-label="Shop">
        <NuxtLink
          v-for="link in shopLinks" :key="link.to" :to="link.to"
          class="nav-link flex items-center text-sm font-medium"
          active-class="" exact-active-class=""
          :class="isActive(link.gender) ? 'is-active' : ''"
        >{{ link.label }}</NuxtLink>
      </nav>

      <div class="ml-auto flex h-full items-center">
        <nav class="mr-4 hidden h-full gap-8 lg:flex" aria-label="Orders">
          <NuxtLink
            v-for="link in helpLinks" :key="link.to" :to="link.to"
            class="nav-link flex items-center text-sm font-medium"
            active-class="is-active"
          >{{ link.label }}</NuxtLink>
        </nav>
        <HeaderSearch />
        <button type="button" aria-label="Open bag" class="press relative -mr-3 flex size-11 items-center justify-center hover:bg-surface" @click="cartOpen.open()">
          <Icon name="lucide:shopping-bag" class="size-5" />
          <ClientOnly>
            <span
              v-if="cart.itemCount > 0" :key="cart.itemCount"
              class="pop absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-juice px-1 text-[11px] font-semibold leading-none"
            >{{ cart.itemCount > 9 ? '9+' : cart.itemCount }}</span>
          </ClientOnly>
        </button>
      </div>
    </div>
  </header>

  <MobileNav v-model="menuOpen" :shop="shopLinks" :help="helpLinks" />
  <CartSheet />
</template>
