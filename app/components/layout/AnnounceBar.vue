<script setup lang="ts">
const config = useRuntimeConfig().public
</script>

<template>
  <div class="bg-surface border-b border-line py-2 px-4 text-center text-xs text-mute-strong">
    Cash on Delivery across Bangladesh · We call to confirm before shipping · {{ config.storeName }}
  </div>
</template>
