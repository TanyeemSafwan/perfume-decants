<script setup lang="ts">
const config = useRuntimeConfig().public
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="px-3 pt-3">
      <div class="flex h-[60px] items-center justify-between rounded-full bg-surface px-6">
        <NuxtLink to="/" class="font-display text-lg leading-none">{{ config.storeName }}</NuxtLink>
        <a :href="`tel:${config.storePhone}`" class="flex min-h-[44px] items-center gap-2 text-sm font-medium"><Icon name="lucide:phone" class="size-4" /> {{ config.storePhone }}</a>
      </div>
    </header>
    <main class="grow">
      <slot />
    </main>
  </div>
</template>
