<script setup lang="ts">
definePageMeta({ layout: 'admin' })
const config = useRuntimeConfig().public
const { formatMoney } = useMoney()

const { data } = await useFetch('/api/admin/stats')
</script>

<template>
  <div>
    <h1 class="font-display text-2xl text-paper mb-6">Dashboard</h1>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
      <div class="border border-line p-4">
        <p class="text-xs text-mute-strong mb-1">Today's Orders</p>
        <p class="font-display text-2xl text-paper">{{ data?.today.count ?? 0 }}</p>
      </div>
      <div class="border border-line p-4">
        <p class="text-xs text-mute-strong mb-1">Today's Revenue</p>
        <p class="font-display text-2xl text-gold">{{ formatMoney(data?.today.revenue ?? 0) }}</p>
      </div>
      <div class="border border-line p-4">
        <p class="text-xs text-mute-strong mb-1">This Week</p>
        <p class="font-display text-2xl text-paper">{{ data?.week.count ?? 0 }} orders</p>
      </div>
      <div class="border border-line p-4">
        <p class="text-xs text-mute-strong mb-1">Week Revenue</p>
        <p class="font-display text-2xl text-gold">{{ formatMoney(data?.week.revenue ?? 0) }}</p>
      </div>
    </div>

    <div class="grid lg:grid-cols-2 gap-6 mb-8">
      <div class="border border-line p-4">
        <div class="flex items-center justify-between mb-3">
          <p class="text-sm text-paper">Needs Attention</p>
          <NuxtLink :to="`/${config.adminPanelPath}/orders?status=pending`" class="text-xs text-gold">View →</NuxtLink>
        </div>
        <div class="flex flex-wrap gap-2">
          <AppBadge v-for="(count, status) in data?.statusCounts" :key="status" :tone="status === 'pending' ? 'gold' : 'default'">
            {{ status }}: {{ count }}
          </AppBadge>
        </div>
      </div>

      <div class="border border-line p-4">
        <p class="text-sm text-paper mb-3">Low Stock</p>
        <ul v-if="data?.lowStock?.length" class="space-y-2">
          <li v-for="p in data.lowStock" :key="p.id" class="text-xs text-mute flex justify-between">
            <span>{{ p.brand }} {{ p.name }}</span>
            <span class="text-danger">Low</span>
          </li>
        </ul>
        <p v-else class="text-xs text-mute">All stocked up.</p>
      </div>
    </div>

    <div class="grid lg:grid-cols-2 gap-6">
      <div class="border border-line p-4">
        <p class="text-sm text-paper mb-3">Top Products (7 days)</p>
        <ul class="space-y-2">
          <li v-for="p in data?.topProducts" :key="p.name" class="text-xs text-mute flex justify-between">
            <span>{{ p.name }}</span><span class="text-paper">{{ p.qty }} sold</span>
          </li>
        </ul>
      </div>
      <div class="border border-line p-4">
        <p class="text-sm text-paper mb-3">Revenue by Campaign (7 days)</p>
        <ul class="space-y-2">
          <li v-for="c in data?.byCampaign" :key="c.campaign" class="text-xs text-mute flex justify-between">
            <span class="truncate">{{ c.campaign }}</span><span class="text-paper">{{ formatMoney(c.revenue) }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
