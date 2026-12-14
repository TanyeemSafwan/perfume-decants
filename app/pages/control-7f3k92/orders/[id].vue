<script setup lang="ts">
definePageMeta({ layout: 'admin' })

const route = useRoute()
const config = useRuntimeConfig().public
const { formatMoney } = useMoney()

const { data, refresh } = await useFetch(`/api/admin/orders/${route.params.id}`)

const STATUS_OPTIONS = ['pending', 'confirmed', 'decanting', 'packed', 'shipped', 'delivered', 'cancelled', 'returned']
const statusNote = ref('')
const savingStatus = ref(false)

async function setStatus(status: string) {
  savingStatus.value = true
  try {
    await $fetch(`/api/admin/orders/${route.params.id}/status`, { method: 'POST', body: { status, note: statusNote.value || undefined } })
    statusNote.value = ''
    await refresh()
  } finally {
    savingStatus.value = false
  }
}

const courierName = ref(data.value?.order.courier?.name || '')
const consignmentId = ref(data.value?.order.courier?.consignmentId || '')
async function saveCourier() {
  await $fetch(`/api/admin/orders/${route.params.id}/courier`, {
    method: 'POST',
    body: { name: courierName.value || undefined, consignmentId: consignmentId.value || undefined },
  })
  await refresh()
}

const adminNote = ref(data.value?.order.adminNote || '')
async function saveNote() {
  await $fetch(`/api/admin/orders/${route.params.id}/note`, { method: 'POST', body: { note: adminNote.value } })
  await refresh()
}

function printSlip() {
  window.print()
}
</script>

<template>
  <div v-if="data" class="max-w-3xl">
    <div class="flex items-center justify-between mb-6">
      <div>
        <NuxtLink :to="`/${config.adminPanelPath}/orders`" class="text-xs text-mute hover:text-gold mb-2 inline-flex items-center gap-1">
          <Icon name="lucide:arrow-left" class="size-3.5" /> All Orders
        </NuxtLink>
        <h1 class="font-display text-2xl text-paper">{{ data.order.orderNumber }}</h1>
        <p class="text-xs text-mute">Tracking: {{ data.order.trackingId }} · {{ new Date(data.order.createdAt).toLocaleString() }}</p>
      </div>
      <div class="flex items-center gap-2">
        <StatusPill :status="data.order.status" />
        <AppButton size="sm" variant="secondary" @click="printSlip"><Icon name="lucide:printer" class="size-3.5" /> Print Slip</AppButton>
      </div>
    </div>

    <div class="grid md:grid-cols-3 gap-6">
      <div class="md:col-span-2 space-y-6">
        <!-- Items -->
        <div class="border border-line p-4">
          <p class="text-xs text-mute-strong mb-3">Items</p>
          <ul class="divide-y divide-line">
            <li v-for="(item, i) in data.order.items" :key="i" class="flex items-center gap-3 py-2">
              <img v-if="item.imageUrl" :src="item.imageUrl" class="size-10 object-cover bg-surface-raised shrink-0" :alt="item.productName">
              <span class="text-sm text-paper grow">{{ item.productName }} ({{ item.sizeMl }}ml) × {{ item.qty }}</span>
              <span class="text-sm text-mute">{{ formatMoney(item.lineTotal) }}</span>
            </li>
          </ul>
          <div class="pt-3 mt-2 border-t border-line text-sm space-y-1">
            <div class="flex justify-between text-mute"><span>Subtotal</span><span>{{ formatMoney(data.order.subtotal) }}</span></div>
            <div class="flex justify-between text-mute"><span>Shipping</span><span>{{ formatMoney(data.order.shippingFee) }}</span></div>
            <div class="flex justify-between text-paper font-medium"><span>Total</span><span>{{ formatMoney(data.order.total) }}</span></div>
          </div>
        </div>

        <!-- Status workflow -->
        <div class="border border-line p-4">
          <p class="text-xs text-mute-strong mb-3">Update Status</p>
          <div class="flex flex-wrap gap-2 mb-3">
            <button
              v-for="s in STATUS_OPTIONS" :key="s"
              class="border px-3 py-2 text-xs capitalize min-h-[36px]"
              :class="data.order.status === s ? 'border-gold text-gold bg-gold/10' : 'border-line text-mute hover:border-gold/50'"
              :disabled="savingStatus"
              @click="setStatus(s)"
            >{{ s }}</button>
          </div>
          <input v-model="statusNote" placeholder="Optional note for this status change…" class="w-full bg-bg border border-line px-3 py-2 text-xs text-paper outline-none focus:border-gold">

          <div class="mt-4 pt-4 border-t border-line">
            <p class="text-xs text-mute-strong mb-2">History</p>
            <ul class="space-y-1.5">
              <li v-for="(h, i) in data.order.statusHistory" :key="i" class="text-xs text-mute flex justify-between">
                <span class="capitalize text-paper">{{ h.status }}</span>
                <span>{{ new Date(h.at).toLocaleString() }} · {{ h.by }}</span>
              </li>
            </ul>
          </div>
        </div>

        <!-- Courier -->
        <div class="border border-line p-4">
          <p class="text-xs text-mute-strong mb-3">Courier</p>
          <div class="grid grid-cols-2 gap-3 mb-3">
            <input v-model="courierName" placeholder="Courier name (e.g. Pathao)" class="bg-bg border border-line px-3 py-2 text-sm text-paper outline-none focus:border-gold">
            <input v-model="consignmentId" placeholder="Consignment ID" class="bg-bg border border-line px-3 py-2 text-sm text-paper outline-none focus:border-gold">
          </div>
          <AppButton size="sm" variant="secondary" @click="saveCourier">Save</AppButton>
        </div>

        <!-- Internal note -->
        <div class="border border-line p-4">
          <p class="text-xs text-mute-strong mb-3">Internal Note</p>
          <textarea v-model="adminNote" rows="3" class="w-full bg-bg border border-line px-3 py-2 text-sm text-paper outline-none focus:border-gold mb-3" />
          <AppButton size="sm" variant="secondary" @click="saveNote">Save Note</AppButton>
        </div>
      </div>

      <div class="space-y-6">
        <!-- Customer -->
        <div class="border border-line p-4">
          <p class="text-xs text-mute-strong mb-3">Customer</p>
          <p class="text-sm text-paper mb-1">{{ data.order.customer.name }}</p>
          <a :href="`tel:${data.order.customer.phone}`" class="text-sm text-gold block mb-1">{{ data.order.customer.phone }}</a>
          <p v-if="data.order.customer.email" class="text-xs text-mute">{{ data.order.customer.email }}</p>
        </div>

        <!-- Shipping -->
        <div class="border border-line p-4">
          <p class="text-xs text-mute-strong mb-3">Delivery Address</p>
          <p class="text-sm text-paper leading-relaxed">
            {{ data.order.shipping.address }}<br>
            {{ data.order.shipping.area }}, {{ data.order.shipping.district }}<br>
            {{ data.order.shipping.division }}
          </p>
          <p v-if="data.order.shipping.landmark" class="text-xs text-mute mt-2">Landmark: {{ data.order.shipping.landmark }}</p>
          <p v-if="data.order.shipping.note" class="text-xs text-mute mt-2">Note: {{ data.order.shipping.note }}</p>
        </div>

        <!-- Attribution -->
        <div v-if="data.order.attribution?.utmCampaign || data.order.attribution?.fbclid" class="border border-line p-4">
          <p class="text-xs text-mute-strong mb-2">Attribution</p>
          <p v-if="data.order.attribution.utmCampaign" class="text-xs text-mute">Campaign: {{ data.order.attribution.utmCampaign }}</p>
          <p v-if="data.order.attribution.fbclid" class="text-xs text-gold">From Facebook click</p>
        </div>

        <!-- Other orders -->
        <div v-if="data.customerOtherOrders?.length" class="border border-line p-4">
          <p class="text-xs text-mute-strong mb-3">Customer's Other Orders</p>
          <ul class="space-y-2">
            <li v-for="o in data.customerOtherOrders" :key="o.id">
              <NuxtLink :to="`/${config.adminPanelPath}/orders/${o.id}`" class="text-xs text-mute hover:text-gold flex justify-between">
                <span>{{ o.orderNumber }}</span><span>{{ formatMoney(o.total) }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>
