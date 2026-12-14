<script setup lang="ts">
const props = defineProps<{ district?: string; editable?: boolean }>()
const cart = useCartStore()
const { formatMoney } = useMoney()
const { data: rules } = useFetch('/api/delivery', { key: 'delivery' })

// The saved bag only exists in the browser; reading it before mount would not match the server's HTML.
const mounted = ref(false)
onMounted(() => { mounted.value = true })
const lines = computed(() => (mounted.value ? cart.lines : []))
const subtotal = computed(() => (mounted.value ? cart.subtotal : 0))

const threshold = computed(() => rules.value?.freeShippingThreshold ?? null)
// Over the free-delivery threshold the district no longer matters.
const fee = computed(() => {
  if (!rules.value || !lines.value.length) return null
  const free = threshold.value !== null && subtotal.value >= threshold.value
  return free || props.district ? shippingFeeFor(rules.value, subtotal.value, props.district ?? '') : null
})
const toFreeDelivery = computed(() =>
  threshold.value !== null && lines.value.length ? Math.max(0, threshold.value - subtotal.value) : 0,
)
const feeGuide = computed(() => {
  if (!rules.value) return ''
  const tiers = rules.value.shippingTiers.map((t) => `${t.label}: ${formatMoney(t.fee)}`)
  return [...tiers, `Elsewhere: ${formatMoney(rules.value.defaultShippingFee)}`].join(' · ')
})
const belowMinimum = computed(() =>
  !!rules.value?.minimumOrderValue && lines.value.length > 0 && subtotal.value < rules.value.minimumOrderValue,
)
</script>

<template>
  <section class="rounded-card border border-line bg-white" aria-label="Order summary">
    <h2 class="border-b border-line px-4 py-3 font-display text-lg">Order summary</h2>

    <p v-if="!lines.length" class="px-4 py-8 text-center text-sm text-mute">Nothing added yet. Tap a size to start your order.</p>

    <ul v-else class="divide-y divide-line">
      <li v-for="line in lines" :key="line.productId + line.variantId" class="flex gap-3 p-4">
        <PerfumeArt
          class="h-16 w-12 shrink-0 rounded-card" compact
          :name="line.name" :brand="line.brand" :family="line.family" :photo="mainPhoto({ image: { url: line.imageUrl } })"
        />
        <div class="min-w-0 grow">
          <p class="truncate text-sm font-medium">{{ line.name }}</p>
          <p class="text-xs text-mute">{{ line.brand }} · {{ line.sizeMl }} ml<template v-if="!editable"> × {{ line.qty }}</template></p>
          <div v-if="editable" class="mt-2 flex items-center gap-3">
            <QuantityStepper :model-value="line.qty" @update:model-value="(v) => cart.setQty(line.productId, line.variantId, v)" />
            <button type="button" class="text-xs text-mute underline underline-offset-4 hover:text-danger" @click="cart.remove(line.productId, line.variantId)">Remove</button>
          </div>
        </div>
        <p class="shrink-0 text-sm font-medium">{{ formatMoney(line.unitPrice * line.qty) }}</p>
      </li>
    </ul>

    <dl class="space-y-2 border-t border-line bg-surface px-4 py-4 text-sm">
      <div class="flex justify-between gap-4">
        <dt class="text-mute">Subtotal</dt>
        <dd>{{ formatMoney(subtotal) }}</dd>
      </div>
      <div class="flex justify-between gap-4">
        <dt class="text-mute">Delivery</dt>
        <dd v-if="fee !== null">{{ fee ? formatMoney(fee) : 'Free' }}</dd>
        <dd v-else class="text-mute">Choose your district</dd>
      </div>
      <div class="flex items-baseline justify-between gap-4 border-t border-line pt-3">
        <dt class="font-medium">Total<span v-if="fee === null" class="font-normal text-mute"> before delivery</span></dt>
        <dd class="font-display text-xl">{{ formatMoney(subtotal + (fee ?? 0)) }}</dd>
      </div>
    </dl>

    <div class="space-y-2 px-4 py-3 text-xs text-mute">
      <p v-if="belowMinimum" class="text-danger">The minimum order is {{ formatMoney(rules!.minimumOrderValue) }}.</p>
      <p v-if="toFreeDelivery" class="font-medium text-success">Add {{ formatMoney(toFreeDelivery) }} more for free delivery.</p>
      <p v-if="fee === null && feeGuide">{{ feeGuide }}</p>
      <p>Cash on Delivery. You pay the courier when it arrives.</p>
    </div>

    <div v-if="$slots.default" class="border-t border-line p-4">
      <slot />
    </div>
  </section>
</template>
