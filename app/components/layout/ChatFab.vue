<script setup lang="ts">
const config = useRuntimeConfig().public
</script>

<template>
  <a
    v-if="config.messengerUrl"
    :href="config.messengerUrl"
    target="_blank"
    rel="noopener"
    aria-label="Message us on Messenger"
    class="fixed bottom-20 sm:bottom-6 right-4 z-30 size-14 rounded-full bg-gold text-white flex items-center justify-center shadow-none border border-gold transition-transform duration-200 hover:scale-105"
  >
    <Icon name="lucide:message-circle" class="size-6" />
  </a>
</template>
