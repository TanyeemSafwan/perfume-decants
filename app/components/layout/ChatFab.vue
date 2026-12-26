<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig().public
const cart = useCartStore()
// The saved bag only exists in the browser; reading it before mount would not match the server's HTML.
const mounted = ref(false)
onMounted(() => { mounted.value = true })
</script>

<template>
  <a
    v-if="config.messengerUrl"
    :href="config.messengerUrl"
    target="_blank"
    rel="noopener"
    aria-label="Message us on Messenger"
    :class="(mounted && !cart.isEmpty) || route.path.startsWith('/perfumes/') ? 'bottom-28 sm:bottom-6' : 'bottom-6'"
    class="fixed right-4 z-30 size-14 rounded-full bg-white text-ink flex items-center justify-center shadow-lg border border-line-strong transition-transform duration-200 hover:scale-105"
  >
    <Icon name="lucide:message-circle" class="size-6" />
  </a>
</template>
