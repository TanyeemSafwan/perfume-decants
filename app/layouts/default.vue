<script setup lang="ts">
const route = useRoute()
// These two pages have their own bar at the bottom of a phone screen.
const ownBar = computed(() => route.path === '/order' || route.path.startsWith('/perfumes/'))
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <SiteHeader />
    <main class="grow">
      <slot />
    </main>
    <SiteFooter />
    <PhoneDock v-if="!ownBar" />
  </div>
</template>
