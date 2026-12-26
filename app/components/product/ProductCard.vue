<script setup lang="ts">
const props = defineProps<{ product: any; large?: boolean }>()
const { formatMoney } = useMoney()

const available = computed(() => props.product.variants.filter((v: any) => v.isAvailable))
const minPrice = computed(() => Math.min(...available.value.map((v: any) => v.price)))
const sizes = computed(() => available.value.map((v: any) => v.sizeMl).sort((a: number, b: number) => a - b).join(', '))
const family = computed(() => scentFamily(props.product.notes))
</script>

<template>
  <!-- A large card fills a two-by-two block, so its picture stretches to match its neighbours. -->
  <NuxtLink :to="`/perfumes/${product.slug}`" class="group flex min-w-0 flex-col" :class="large ? 'col-span-2 lg:row-span-2' : ''">
    <PerfumeArt
      class="[&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-out motion-safe:group-hover:[&_img]:scale-[1.03]"
      :class="large ? 'aspect-square lg:aspect-auto lg:min-h-0 lg:grow' : 'aspect-[4/5]'"
      :brand="product.brand" :name="product.name" :family="family" :photo="mainPhoto(product)"
    />
    <div class="pt-3">
      <p class="truncate text-sm text-mute">{{ product.brand }}</p>
      <h3 class="mt-0.5 font-medium leading-snug underline-offset-4 group-hover:underline" :class="large ? 'text-xl' : 'text-base sm:text-lg'">{{ product.name }}</h3>
      <p v-if="available.length" class="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm">
        <span class="font-semibold">From {{ formatMoney(minPrice) }}</span>
        <span class="text-mute">{{ sizes }} ml</span>
      </p>
      <p v-else class="mt-1 text-sm text-mute">Sold out</p>
    </div>
  </NuxtLink>
</template>
