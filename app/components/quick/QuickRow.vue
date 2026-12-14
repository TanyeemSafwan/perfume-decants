<script setup lang="ts">
/**
 * One perfume row in the /order picker: thumbnail, name, brand, and that
 * product's OWN size chips inline — tapping a chip adds it directly, no
 * modal, no page change. This is the component that makes the quick-order
 * page "quick".
 */
const props = defineProps<{ product: any }>()
const cart = useCartStore()
const expanded = ref(false)
const { formatMoney } = useMoney()

function qtyFor(variantId: string) {
  return cart.findLine(props.product.id, variantId)?.qty || 0
}

function toggleVariant(variant: any) {
  const current = qtyFor(variant.id)
  if (current > 0) {
    cart.setQty(props.product.id, variant.id, current + 1)
  } else {
    cart.add({
      productId: props.product.id,
      variantId: variant.id,
      slug: props.product.slug,
      name: props.product.name,
      brand: props.product.brand,
      imageUrl: props.product.image?.url,
      sizeMl: variant.sizeMl,
      unitPrice: variant.price,
    })
  }
}

function decVariant(variant: any) {
  const current = qtyFor(variant.id)
  if (current > 0) cart.setQty(props.product.id, variant.id, current - 1)
}

const rowSelected = computed(() => props.product.variants.some((v: any) => qtyFor(v.id) > 0))
</script>

<template>
  <div class="border-b border-line/60 py-3 px-1" :class="rowSelected ? 'bg-gold/[0.04]' : ''">
    <div class="flex gap-3 items-start">
      <button class="shrink-0" @click="expanded = !expanded">
        <img
          v-if="product.image"
          :src="product.image.url" :alt="product.name"
          class="size-14 sm:size-16 rounded-btn object-cover bg-surface-raised"
        >
        <div v-else class="size-14 sm:size-16 bg-surface-raised flex items-center justify-center">
          <Icon name="lucide:flask-conical" class="size-5 text-mute" />
        </div>
      </button>

      <div class="grow min-w-0">
        <button class="text-left w-full" @click="expanded = !expanded">
          <p class="text-xs text-mute-strong">{{ product.brand }}</p>
          <p class="font-display text-base sm:text-lg text-paper leading-tight truncate">{{ product.name }}</p>
        </button>

        <div class="flex flex-wrap gap-1.5 mt-2">
          <div
            v-for="v in product.variants" :key="v.id"
            class="inline-flex items-center rounded-btn border bg-white transition-colors duration-200"
            :class="qtyFor(v.id) > 0 ? 'border-gold bg-gold/10' : 'border-line-strong'"
          >
            <button
              type="button"
              class="px-2.5 py-2 text-xs min-h-[36px]"
              :class="qtyFor(v.id) > 0 ? 'text-gold' : 'text-paper'"
              @click="toggleVariant(v)"
            >
              {{ v.sizeMl }}ml · {{ formatMoney(v.price) }}
            </button>
            <template v-if="qtyFor(v.id) > 0">
              <button type="button" class="px-2 min-h-[36px] text-gold" aria-label="Decrease" @click="decVariant(v)">−</button>
              <span class="text-xs text-gold w-4 text-center tabular-nums">{{ qtyFor(v.id) }}</span>
              <button type="button" class="px-2 min-h-[36px] text-gold" aria-label="Increase" @click="toggleVariant(v)">+</button>
            </template>
          </div>
        </div>
      </div>
    </div>

    <div v-if="expanded" class="mt-3 pl-1 pr-2">
      <p v-if="product.shortDescription" class="text-xs text-mute mb-2">{{ product.shortDescription }}</p>
      <NotesPyramid v-if="product.notes" :notes="product.notes" />
      <NuxtLink :to="`/perfumes/${product.slug}`" class="text-xs text-gold mt-2 inline-block">View full details →</NuxtLink>
    </div>
  </div>
</template>
