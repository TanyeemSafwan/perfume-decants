<script setup lang="ts">
const props = defineProps<{ product: any }>()
const { formatMoney } = useMoney()

const availableVariants = computed(() => props.product.variants.filter((v: any) => v.isAvailable))
const minPrice = computed(() => Math.min(...availableVariants.value.map((v: any) => v.price)))
const sizeRange = computed(() => {
  const sizes = availableVariants.value.map((v: any) => v.sizeMl)
  return sizes.length > 1 ? `${Math.min(...sizes)}–${Math.max(...sizes)}ml` : `${sizes[0]}ml`
})
</script>

<template>
  <NuxtLink :to="`/perfumes/${product.slug}`" class="group block min-w-0">
    <div class="relative mb-3 aspect-[4/5] overflow-hidden rounded-card bg-surface">
      <NuxtImg
        v-if="product.images?.[0]"
        :src="product.images[0].url"
        :alt="product.images[0].alt || product.name"
        class="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]"
        width="400" height="500" loading="lazy"
      />
    </div>
    <p class="truncate text-xs text-mute">{{ product.brand }}</p>
    <h3 class="font-display text-xl leading-tight group-hover:text-gold">{{ product.name }}</h3>
    <p class="mt-1 text-sm">
      <span class="font-medium">From {{ formatMoney(minPrice) }}</span>
      <span class="text-mute"> · {{ sizeRange }}</span>
    </p>
  </NuxtLink>
</template>
