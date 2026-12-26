<script setup lang="ts">
/**
 * One perfume row in the /order picker: thumbnail, name, brand, and that
 * product's OWN size chips inline — tapping a chip adds it directly, no
 * modal, no page change. This is the component that makes the quick-order
 * page "quick".
 */
const props = defineProps<{ product: any }>()
const cart = useCartStore()
const addToBag = useAddToBag()
const expanded = ref(false)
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
  <div class="mb-2 rounded-card bg-surface p-3 sm:p-3.5">
    <div class="flex items-start gap-4 sm:gap-5">
      <button type="button" class="shrink-0" :aria-label="`Details for ${product.name}`" :aria-expanded="expanded" @click="expanded = !expanded">
        <PerfumeArt
          class="h-28 w-[5.5rem] rounded-[16px] sm:h-32 sm:w-[6.5rem]" compact
          :brand="product.brand" :name="product.name" :family="scentFamily(product.notes)" :photo="mainPhoto(product)"
        />
      </button>

      <div class="min-w-0 grow pt-1 sm:pt-2">
        <button type="button" class="flex w-full items-start justify-between gap-3 text-left" :aria-expanded="expanded" @click="expanded = !expanded">
          <span class="min-w-0">
            <span class="block text-sm text-mute">{{ product.brand }}</span>
            <span class="block text-lg font-semibold leading-snug">{{ product.name }}</span>
          </span>
          <Icon name="lucide:chevron-down" class="mr-1.5 mt-1 size-5 shrink-0 text-mute transition-transform" :class="expanded ? 'rotate-180' : ''" />
        </button>

        <div class="mt-3 flex flex-wrap gap-2">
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
      </div>
    </div>

    <div v-if="expanded" class="enter mt-4 px-1 pb-2 sm:pl-[7.75rem]">
      <p v-if="product.shortDescription" class="mb-4 text-mute-strong">{{ product.shortDescription }}</p>
      <NotesPyramid v-if="product.notes" :notes="product.notes" :family="scentFamily(product.notes)" />
      <NuxtLink :to="`/perfumes/${product.slug}`" class="link mt-3 inline-block py-2 text-sm font-medium">Full details</NuxtLink>
    </div>
  </div>
</template>
