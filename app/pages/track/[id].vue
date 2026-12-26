<script setup lang="ts">
const route = useRoute()
const { formatMoney } = useMoney()

const { data, error, pending } = await useFetch(`/api/track/${route.params.id}`)

useSeoMeta({ title: `Track Order ${route.params.id}` })
</script>

<template>
  <div class="max-w-md mx-auto px-4 py-10 sm:py-16">
    <NuxtLink to="/track" class="text-sm text-mute hover:text-ink mb-6 inline-flex items-center gap-1">
      <Icon name="lucide:arrow-left" class="size-3.5" /> Search another ID
    </NuxtLink>

    <div v-if="pending" class="text-center py-16 text-mute">
      <Icon name="lucide:loader-2" class="size-6 animate-spin mx-auto" />
    </div>

    <div v-else-if="error || !data" class="text-center py-16">
      <Icon name="lucide:search-x" class="size-10 text-mute mx-auto mb-3" />
      <p class="text-mute">No order found with ID "{{ route.params.id }}".</p>
      <p class="text-sm text-mute mt-2">Double-check it against your confirmation page, or message us if you're stuck.</p>
    </div>

    <div v-else>
      <p class="text-sm text-mute-strong mb-1">Order {{ data.orderNumber }}</p>
      <h1 class="font-display text-2xl leading-tight sm:text-3xl mb-6">Tracking {{ data.trackingId }}</h1>

      <OrderTimeline :status="data.status" :history="data.statusHistory as any" />

      <div v-if="data.courier?.consignmentId" class="border border-line-strong p-4 mb-6">
        <p class="text-sm text-mute-strong mb-1">Courier</p>
        <p class="text-sm text-paper">{{ data.courier.name }} — {{ data.courier.consignmentId }}</p>
      </div>

      <div class="border-t border-line pt-6">
        <p class="text-sm text-mute-strong mb-3">Items</p>
        <ul class="space-y-3 mb-4">
          <li v-for="(item, i) in data.items" :key="i" class="flex items-center gap-3">
            <img v-if="item.imageUrl" :src="item.imageUrl" class="size-10 object-cover bg-surface-raised shrink-0" :alt="item.productName">
            <span class="text-sm text-paper grow">{{ item.productName }} ({{ item.sizeMl }}ml) × {{ item.qty }}</span>
          </li>
        </ul>
        <div class="flex items-center justify-between pt-3 border-t border-line">
          <span class="text-sm text-mute">Total</span>
          <span class="text-paper font-medium">{{ formatMoney(data.total) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
