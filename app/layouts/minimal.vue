<script setup lang="ts">
const config = useRuntimeConfig().public
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="border-b border-line">
      <div class="wrap flex h-16 items-center justify-between">
        <NuxtLink to="/" class="font-display text-lg leading-none sm:text-xl">{{ config.storeName }}</NuxtLink>
        <a :href="`tel:${config.storePhone}`" class="flex min-h-[44px] items-center gap-2 text-sm font-medium"><Icon name="lucide:phone" class="size-4" /> {{ config.storePhone }}</a>
      </div>
    </header>
    <main class="grow">
      <slot />
    </main>
  </div>
</template>
