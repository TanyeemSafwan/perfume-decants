<script setup lang="ts">
const config = useRuntimeConfig().public
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="border-b border-line">
      <div class="max-w-5xl mx-auto px-4 h-16 flex items-center justify-center">
        <NuxtLink to="/" class="font-display text-xl text-paper">{{ config.storeName }}</NuxtLink>
      </div>
    </header>
    <main class="grow">
      <slot />
    </main>
  </div>
</template>
