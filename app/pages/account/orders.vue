<script setup lang="ts">
const { formatMoney } = useMoney()
const { data, error } = await useFetch('/api/account/orders')
if (error.value) await navigateTo('/login')
</script>

<template>
  <div class="max-w-xl mx-auto px-4 py-12">
    <NuxtLink to="/account" class="text-sm text-mute hover:text-ink mb-4 inline-block">← Account</NuxtLink>
    <h1 class="font-display text-3xl leading-tight sm:text-4xl mb-6">Order History</h1>

    <ul v-if="data?.items.length" class="space-y-3">
      <li v-for="o in data.items" :key="o.trackingId" class="border border-line-strong p-4">
        <div class="flex items-center justify-between mb-2">
          <span class="text-paper">{{ o.orderNumber }}</span>
          <StatusPill :status="o.status" />
        </div>
        <p class="text-sm text-mute mb-2">{{ new Date(o.createdAt).toLocaleDateString() }} · {{ formatMoney(o.total) }}</p>
        <NuxtLink :to="`/track/${o.trackingId}`" class="text-sm text-ink">Track this order →</NuxtLink>
      </li>
    </ul>
    <p v-else class="text-mute">No orders yet.</p>
  </div>
</template>
