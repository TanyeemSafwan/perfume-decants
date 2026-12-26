<script setup lang="ts">
const { formatMoney } = useMoney()
// Loaded in the browser so that a slow database never holds up a page.
const { data: rules } = useFetch('/api/delivery', { key: 'announce-delivery', server: false, lazy: true })
</script>

<template>
  <p class="bg-cognac px-4 py-2 text-center text-xs text-white sm:text-sm">
    Cash on Delivery across Bangladesh<ClientOnly><template v-if="rules?.freeShippingThreshold">. Free delivery over {{ formatMoney(rules.freeShippingThreshold) }}</template></ClientOnly>
  </p>
</template>
