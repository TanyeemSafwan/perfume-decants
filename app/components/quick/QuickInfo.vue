<script setup lang="ts">
/** What the quick order list shows about one perfume, without leaving the list. */
const open = defineModel<boolean>({ required: true })
const props = defineProps<{ product: any }>()
const family = computed(() => scentFamily(props.product.notes))
</script>

<template>
  <AppSheet v-model="open" :title="product.name" side="right">
    <div class="px-3 pb-3">
      <PerfumeArt class="aspect-[5/4] w-full rounded-card" :brand="product.brand" :name="product.name" :family="family" :photo="mainPhoto(product)" />
      <div class="px-3 py-5">
        <p class="text-mute">{{ product.brand }}, {{ product.concentration }}</p>
        <p v-if="product.shortDescription" class="mt-1 text-lg leading-snug">{{ product.shortDescription }}</p>
      </div>
      <div class="rounded-card bg-surface p-5">
        <h3 class="mb-3 font-semibold">Add a size</h3>
        <QuickSizes :product="product" />
      </div>
      <div v-if="product.notes" class="mt-2 rounded-card bg-surface p-5">
        <h3 class="mb-4 font-semibold">How it smells</h3>
        <NotesPyramid :notes="product.notes" :family="family" />
      </div>
      <NuxtLink :to="`/perfumes/${product.slug}`" class="press mt-2 flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-line-strong font-semibold hover:border-ink">Full details</NuxtLink>
    </div>
  </AppSheet>
</template>
