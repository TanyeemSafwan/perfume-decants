<script setup lang="ts">
const props = defineProps<{ product: any }>()
const { formatMoney } = useMoney()

const availableVariants = computed(() => props.product.variants.filter((v: any) => v.isAvailable))
const minPrice = computed(() => Math.min(...availableVariants.value.map((v: any) => v.price)))
const sizeRange = computed(() => {
  const sizes = availableVariants.value.map((v: any) => v.sizeMl)
  return sizes.length > 1 ? `${Math.min(...sizes)}–${Math.max(...sizes)} ml` : `${sizes[0]} ml`
})
const family = computed(() => scentFamily(props.product.notes))
</script>

<template>
  <NuxtLink :to="`/perfumes/${product.slug}`" class="group block min-w-0">
    <PerfumeArt
      class="aspect-[4/5] rounded-card [&_.vial]:transition-transform [&_.vial]:duration-300 motion-safe:group-hover:[&_.vial]:-translate-y-2"
      :brand="product.brand" :name="product.name" :family="family" :photo="realPhoto(product)"
    />
    <div class="mt-3 flex flex-col gap-x-3 sm:flex-row sm:items-start sm:justify-between">
      <div class="min-w-0">
        <h3 class="font-display text-lg leading-tight group-hover:underline underline-offset-4">{{ product.name }}</h3>
        <p class="text-sm text-mute">{{ product.brand }} · {{ families[family].label }}</p>
      </div>
      <p class="shrink-0 text-sm sm:text-right">
        <span class="font-semibold">{{ formatMoney(minPrice) }}+</span>
        <span class="ml-1.5 text-mute sm:ml-0 sm:block">{{ sizeRange }}</span>
      </p>
    </div>
  </NuxtLink>
</template>
