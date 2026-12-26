<script setup lang="ts">
/** A perfume's sizes as buttons: tap one to add it, then change the number in place. */
const props = defineProps<{ product: any }>()
const cart = useCartStore()
const addToBag = useAddToBag()
// The saved bag only exists in the browser; reading it before mount would not match the server's HTML.
const mounted = ref(false)
onMounted(() => { mounted.value = true })
const { formatMoney } = useMoney()

function qtyFor(variantId: string) {
  return mounted.value ? cart.findLine(props.product.id, variantId)?.qty || 0 : 0
}

function toggleVariant(variant: any) {
  const current = qtyFor(variant.id)
  if (current > 0) {
    cart.setQty(props.product.id, variant.id, current + 1)
  } else {
    addToBag(props.product, variant)
  }
}

function decVariant(variant: any) {
  const current = qtyFor(variant.id)
  if (current > 0) cart.setQty(props.product.id, variant.id, current - 1)
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <div
      v-for="v in product.variants" :key="v.id"
      class="inline-flex items-stretch overflow-hidden rounded-full transition-colors"
      :class="qtyFor(v.id) > 0 ? 'bg-juice' : 'bg-white hover:bg-surface-raised'"
    >
      <button type="button" class="min-h-[44px] px-4 text-sm" :aria-label="`Add ${v.sizeMl} ml of ${product.name}, ${formatMoney(v.price)}`" @click="toggleVariant(v)">
        <span class="font-semibold">{{ v.sizeMl }} ml</span> {{ formatMoney(v.price) }}
      </button>
      <template v-if="qtyFor(v.id) > 0">
        <button type="button" class="w-9 border-l border-ink/20" aria-label="One fewer" @click="decVariant(v)">−</button>
        <span class="flex w-5 items-center justify-center text-sm font-semibold tabular-nums">{{ qtyFor(v.id) }}</span>
        <button type="button" class="w-10 pr-1" aria-label="One more" @click="toggleVariant(v)">+</button>
      </template>
    </div>
  </div>
</template>
