<script setup lang="ts">
definePageMeta({ layout: 'admin' })
const config = useRuntimeConfig().public
const { formatMoney } = useMoney()

const search = ref('')
const statusFilter = ref('')
const { data, refresh } = await useFetch('/api/admin/products', {
  query: computed(() => ({ search: search.value || undefined, status: statusFilter.value || undefined })),
})

async function toggleAvailability(product: any, variantId: string) {
  const variants = product.variants.map((v: any) => v.id === variantId ? { ...v, isAvailable: !v.isAvailable } : v)
  await $fetch(`/api/admin/products/${product.id}`, { method: 'PUT', body: { variants } })
  refresh()
}

async function duplicate(id: string) {
  const res = await $fetch(`/api/admin/products/${id}/duplicate`, { method: 'POST' })
  await navigateTo(`/${config.adminPanelPath}/products/${res.id}`)
}

async function remove(id: string) {
  if (!confirm('Delete this product? Products used in past orders are archived instead of deleted.')) return
  await $fetch(`/api/admin/products/${id}`, { method: 'DELETE' })
  refresh()
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="font-display text-2xl text-paper">Products</h1>
      <AppButton @click="$router.push(`/${config.adminPanelPath}/products/new`)">
        <Icon name="lucide:plus" class="size-4" /> New Product
      </AppButton>
    </div>

    <div class="flex gap-3 mb-5">
      <input v-model="search" placeholder="Search name or brand…" class="grow bg-surface border border-line px-3 py-2.5 text-sm text-paper outline-none focus:border-gold">
      <select v-model="statusFilter" class="bg-surface border border-line px-3 py-2.5 text-sm text-paper">
        <option value="">All Status</option>
        <option value="active">Active</option>
        <option value="draft">Draft</option>
        <option value="archived">Archived</option>
      </select>
    </div>

    <div class="space-y-3">
      <div v-for="p in data?.items" :key="p.id" class="border border-line p-4">
        <div class="flex items-start justify-between gap-3 mb-3">
          <div class="flex gap-3 min-w-0">
            <img v-if="p.images?.[0]" :src="p.images[0].url" class="size-14 object-cover bg-surface-raised shrink-0" :alt="p.name">
            <div class="min-w-0">
              <p class="text-xs text-mute">{{ p.brand }}</p>
              <p class="text-paper truncate">{{ p.name }}</p>
              <AppBadge :tone="p.status === 'active' ? 'success' : p.status === 'draft' ? 'mute' : 'danger'">{{ p.status }}</AppBadge>
            </div>
          </div>
          <div class="flex gap-1.5 shrink-0">
            <AppButton size="sm" variant="secondary" @click="$router.push(`/${config.adminPanelPath}/products/${p.id}`)">Edit</AppButton>
            <AppButton size="sm" variant="ghost" @click="duplicate(p.id)"><Icon name="lucide:copy" class="size-3.5" /></AppButton>
            <AppButton size="sm" variant="ghost" @click="remove(p.id)"><Icon name="lucide:trash-2" class="size-3.5 text-danger" /></AppButton>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="v in p.variants" :key="v.id"
            class="border px-2.5 py-1.5 text-xs flex items-center gap-1.5"
            :class="v.isAvailable ? 'border-line-strong text-paper' : 'border-line text-mute line-through'"
            @click="toggleAvailability(p, v.id)"
          >
            {{ v.sizeMl }}ml · {{ formatMoney(v.price) }}
            <Icon :name="v.isAvailable ? 'lucide:eye' : 'lucide:eye-off'" class="size-3" />
          </button>
        </div>
      </div>
      <p v-if="data?.items.length === 0" class="text-center text-mute py-12">No products yet.</p>
    </div>
  </div>
</template>
