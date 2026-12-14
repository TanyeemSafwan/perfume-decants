<script setup lang="ts">
definePageMeta({ layout: 'admin' })

const config = useRuntimeConfig().public
const route = useRoute()
const router = useRouter()
const { formatMoney } = useMoney()

const STATUS_OPTIONS = ['pending', 'confirmed', 'decanting', 'packed', 'shipped', 'delivered', 'cancelled', 'returned']

const SAVED_VIEWS = [
  { key: 'needsConfirming', label: 'Needs Confirming', query: { status: 'pending', sort: 'oldest' } },
  { key: 'readyToShip', label: 'Ready to Ship', query: { status: 'confirmed,packed', sort: 'oldest' } },
  { key: 'outForDelivery', label: 'Out for Delivery', query: { status: 'shipped', sort: 'oldest' } },
  { key: 'stale', label: 'Stale (48h+)', query: { flag: 'stale', sort: 'oldest' } },
  { key: 'today', label: "Today's Orders", query: { dateFrom: 'today', sort: 'newest' } },
]

// Filter state, synced to the URL so a filtered view is bookmarkable.
const q = ref((route.query.q as string) || '')
const statusFilter = ref<string[]>(route.query.status ? (route.query.status as string).split(',') : [])
const channel = ref((route.query.channel as string) || '')
const division = ref((route.query.division as string) || '')
const district = ref((route.query.district as string) || '')
const dateFrom = ref((route.query.dateFrom as string) || '')
const dateTo = ref((route.query.dateTo as string) || '')
const minTotal = ref((route.query.minTotal as string) || '')
const maxTotal = ref((route.query.maxTotal as string) || '')
const itemCount = ref((route.query.itemCount as string) || '')
const customerType = ref((route.query.customerType as string) || '')
const flag = ref((route.query.flag as string) || '')
const sort = ref((route.query.sort as string) || 'needsAttention')
const page = ref(Number(route.query.page) || 1)
const filtersOpen = ref(false)
const selected = ref<Set<string>>(new Set())

const { divisions, districtsFor } = useBangladeshGeo()
const districts = computed(() => (division.value ? districtsFor(division.value) : []))

const apiQuery = computed(() => ({
  q: q.value || undefined,
  status: statusFilter.value.length ? statusFilter.value : undefined,
  channel: channel.value || undefined,
  division: division.value || undefined,
  district: district.value || undefined,
  dateFrom: dateFrom.value || undefined,
  dateTo: dateTo.value || undefined,
  minTotal: minTotal.value ? Number(minTotal.value) * 100 : undefined,
  maxTotal: maxTotal.value ? Number(maxTotal.value) * 100 : undefined,
  itemCount: itemCount.value || undefined,
  customerType: customerType.value || undefined,
  flag: flag.value || undefined,
  sort: sort.value,
  page: page.value,
  pageSize: 30,
}))

// Keep the URL in sync with filter state (bookmarkable, shareable, reload-stable).
watch(apiQuery, (val) => {
  const clean: Record<string, any> = {}
  for (const [k, v] of Object.entries(val)) {
    if (v === undefined || v === '' || (Array.isArray(v) && v.length === 0)) continue
    clean[k] = Array.isArray(v) ? v.join(',') : v
  }
  router.replace({ query: clean })
}, { deep: true })

watch([q, statusFilter, channel, division, district, dateFrom, dateTo, minTotal, maxTotal, itemCount, customerType, flag, sort], () => {
  page.value = 1
  selected.value = new Set()
}, { deep: true })

const { data, pending, refresh } = await useFetch('/api/admin/orders', { query: apiQuery })

function applyView(view: typeof SAVED_VIEWS[0]) {
  statusFilter.value = view.query.status ? view.query.status.split(',') : []
  sort.value = view.query.sort
  flag.value = (view.query as any).flag || ''
  dateFrom.value = (view.query as any).dateFrom || ''
}

function toggleStatus(s: string) {
  statusFilter.value = statusFilter.value.includes(s)
    ? statusFilter.value.filter((x) => x !== s)
    : [...statusFilter.value, s]
}

function toggleSelect(id: string) {
  const next = new Set(selected.value)
  next.has(id) ? next.delete(id) : next.add(id)
  selected.value = next
}
function toggleSelectAll() {
  if (!data.value) return
  selected.value = selected.value.size === data.value.items.length
    ? new Set()
    : new Set(data.value.items.map((o: any) => o.id))
}

const bulkStatus = ref('')
async function applyBulkStatus() {
  if (!bulkStatus.value || selected.value.size === 0) return
  await $fetch('/api/admin/orders/bulk-status', {
    method: 'POST',
    body: { ids: [...selected.value], status: bulkStatus.value },
  })
  selected.value = new Set()
  bulkStatus.value = ''
  refresh()
}

function exportCsv() {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(apiQuery.value)) {
    if (v === undefined || v === '') continue
    params.set(k, Array.isArray(v) ? v.join(',') : String(v))
  }
  window.open(`/api/admin/orders/export?${params.toString()}`, '_blank')
}

function clearFilters() {
  q.value = ''; statusFilter.value = []; channel.value = ''; division.value = ''; district.value = ''
  dateFrom.value = ''; dateTo.value = ''; minTotal.value = ''; maxTotal.value = ''
  itemCount.value = ''; customerType.value = ''; flag.value = ''; sort.value = 'needsAttention'
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-5">
      <h1 class="font-display text-2xl text-paper">Orders</h1>
      <div class="flex gap-2">
        <AppButton size="sm" variant="secondary" @click="exportCsv">
          <Icon name="lucide:download" class="size-3.5" /> Export CSV
        </AppButton>
        <button class="sm:hidden border border-line-strong px-3 text-paper" @click="filtersOpen = true">
          <Icon name="lucide:sliders-horizontal" class="size-4" />
        </button>
      </div>
    </div>

    <!-- Summary bar -->
    <div v-if="data" class="flex gap-4 text-xs text-mute mb-4">
      <span>{{ data.total }} orders match</span>
      <span class="text-gold">{{ formatMoney(data.summary.revenue) }} total</span>
    </div>

    <!-- Saved views -->
    <div class="flex gap-2 overflow-x-auto hide-scrollbar mb-4">
      <button
        v-for="view in SAVED_VIEWS" :key="view.key"
        class="shrink-0 border border-line-strong px-3 py-1.5 text-xs text-mute hover:border-gold hover:text-gold"
        @click="applyView(view)"
      >{{ view.label }}</button>
      <button class="shrink-0 border border-line px-3 py-1.5 text-xs text-mute" @click="clearFilters">Clear All</button>
    </div>

    <!-- Search -->
    <div class="relative mb-4">
      <Icon name="lucide:search" class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-mute" />
      <input
        v-model="q" placeholder="Search order #, tracking ID, phone, name, address…"
        class="w-full bg-surface border border-line pl-10 pr-4 py-2.5 text-sm text-paper outline-none focus:border-gold min-h-[44px]"
      >
    </div>

    <!-- Desktop filter row -->
    <div class="hidden sm:flex flex-wrap gap-2 mb-4 items-center">
      <button
        v-for="s in STATUS_OPTIONS" :key="s"
        class="border px-2.5 py-1.5 text-xs capitalize"
        :class="statusFilter.includes(s) ? 'border-gold text-gold bg-gold/10' : 'border-line text-mute'"
        @click="toggleStatus(s)"
      >
        {{ s }} <span v-if="data?.summary.statusCounts[s]" class="opacity-60">{{ data.summary.statusCounts[s] }}</span>
      </button>
    </div>

    <div class="hidden sm:grid grid-cols-6 gap-2 mb-5">
      <select v-model="channel" class="bg-surface border border-line px-2 py-2 text-xs text-paper">
        <option value="">Any Channel</option>
        <option value="quick">Quick Order</option>
        <option value="cart">Full Site</option>
      </select>
      <select v-model="division" class="bg-surface border border-line px-2 py-2 text-xs text-paper">
        <option value="">Any Division</option>
        <option v-for="d in divisions" :key="d" :value="d">{{ d }}</option>
      </select>
      <select v-model="district" :disabled="!division" class="bg-surface border border-line px-2 py-2 text-xs text-paper disabled:opacity-50">
        <option value="">Any District</option>
        <option v-for="d in districts" :key="d" :value="d">{{ d }}</option>
      </select>
      <select v-model="customerType" class="bg-surface border border-line px-2 py-2 text-xs text-paper">
        <option value="">New & Repeat</option>
        <option value="new">New Customer</option>
        <option value="repeat">Repeat Customer</option>
      </select>
      <select v-model="flag" class="bg-surface border border-line px-2 py-2 text-xs text-paper">
        <option value="">No Flag</option>
        <option value="hasNote">Has Note</option>
        <option value="duplicatePhone">Duplicate Phone Today</option>
        <option value="suspicious">Suspicious (3+ in 24h)</option>
        <option value="stale">Stale (48h+)</option>
      </select>
      <select v-model="sort" class="bg-surface border border-line px-2 py-2 text-xs text-paper">
        <option value="needsAttention">Needs Attention</option>
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
        <option value="highest">Highest Value</option>
        <option value="lowest">Lowest Value</option>
      </select>
    </div>

    <!-- Bulk action bar -->
    <div v-if="selected.size > 0" class="flex items-center gap-3 bg-surface border border-gold/40 px-4 py-3 mb-4">
      <span class="text-xs text-paper">{{ selected.size }} selected</span>
      <select v-model="bulkStatus" class="bg-bg border border-line px-2 py-1.5 text-xs text-paper">
        <option value="">Set status to…</option>
        <option v-for="s in STATUS_OPTIONS" :key="s" :value="s">{{ s }}</option>
      </select>
      <AppButton size="sm" :disabled="!bulkStatus" @click="applyBulkStatus">Apply</AppButton>
    </div>

    <!-- Orders table -->
    <div v-if="pending" class="space-y-2">
      <AppSkeleton v-for="i in 8" :key="i" class="h-16" />
    </div>
    <div v-else class="border border-line overflow-x-auto">
      <table class="w-full text-sm min-w-[820px]">
        <thead>
          <tr class="border-b border-line text-left text-xs text-mute-strong">
            <th class="p-3 w-8"><input type="checkbox" :checked="selected.size > 0 && selected.size === data?.items.length" @change="toggleSelectAll"></th>
            <th class="p-3">Order</th>
            <th class="p-3">Customer</th>
            <th class="p-3">Items</th>
            <th class="p-3">District</th>
            <th class="p-3">Total</th>
            <th class="p-3">Status</th>
            <th class="p-3">Channel</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="o in data?.items" :key="o.id"
            class="border-b border-line/60 hover:bg-surface cursor-pointer"
            @click="$router.push(`/${config.adminPanelPath}/orders/${o.id}`)"
          >
            <td class="p-3" @click.stop>
              <input type="checkbox" :checked="selected.has(o.id)" @change="toggleSelect(o.id)">
            </td>
            <td class="p-3">
              <p class="text-paper">{{ o.orderNumber }}</p>
              <p class="text-xs text-mute">{{ new Date(o.createdAt).toLocaleDateString('en-BD', { day: 'numeric', month: 'short' }) }}</p>
            </td>
            <td class="p-3">
              <p class="text-paper">{{ o.customer.name }}</p>
              <a :href="`tel:${o.customer.phone}`" class="text-xs text-gold" @click.stop>{{ o.customer.phone }}</a>
            </td>
            <td class="p-3 text-xs text-mute max-w-[180px] truncate">
              {{ o.items.map((i: any) => `${i.productName} ${i.sizeMl}ml×${i.qty}`).join(', ') }}
            </td>
            <td class="p-3 text-xs text-mute">{{ o.shipping.district }}</td>
            <td class="p-3 text-paper">{{ formatMoney(o.total) }}</td>
            <td class="p-3"><StatusPill :status="o.status" /></td>
            <td class="p-3"><AppBadge tone="mute">{{ o.channel }}</AppBadge></td>
          </tr>
        </tbody>
      </table>
      <p v-if="data?.items.length === 0" class="text-center text-mute py-12">No orders match these filters.</p>
    </div>

    <!-- Pagination -->
    <div v-if="data && data.total > data.pageSize" class="flex justify-center gap-2 mt-6">
      <AppButton
        v-for="n in Math.ceil(data.total / data.pageSize)" :key="n"
        size="sm" :variant="page === n ? 'primary' : 'secondary'" @click="page = n"
      >{{ n }}</AppButton>
    </div>

    <!-- Mobile filter sheet -->
    <AppSheet v-model="filtersOpen" title="Filters">
      <div class="p-4 space-y-4">
        <div>
          <p class="text-xs text-mute-strong mb-2">Status</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="s in STATUS_OPTIONS" :key="s" class="border px-2.5 py-1.5 text-xs capitalize"
              :class="statusFilter.includes(s) ? 'border-gold text-gold' : 'border-line text-mute'"
              @click="toggleStatus(s)"
            >{{ s }}</button>
          </div>
        </div>
        <select v-model="channel" class="w-full bg-bg border border-line px-3 py-2.5 text-sm text-paper">
          <option value="">Any Channel</option>
          <option value="quick">Quick Order</option>
          <option value="cart">Full Site</option>
        </select>
        <select v-model="sort" class="w-full bg-bg border border-line px-3 py-2.5 text-sm text-paper">
          <option value="needsAttention">Needs Attention</option>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="highest">Highest Value</option>
          <option value="lowest">Lowest Value</option>
        </select>
      </div>
      <template #footer>
        <div class="p-4">
          <AppButton block @click="filtersOpen = false">Show Results</AppButton>
        </div>
      </template>
    </AppSheet>
  </div>
</template>
