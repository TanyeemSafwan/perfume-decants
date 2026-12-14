<script setup lang="ts">
const route = useRoute()
const { data } = await useFetch('/api/collections')
const collection = computed(() => data.value?.items.find((c: any) => c.slug === route.params.slug))

const { data: productsData } = await useFetch('/api/products', {
  query: { collection: route.params.slug as string, pageSize: 48 },
})

if (!collection.value) {
  throw createError({ statusCode: 404, statusMessage: 'Collection not found' })
}

useSeoMeta({ title: () => collection.value?.name })
</script>

<template>
  <div v-if="collection" class="max-w-6xl mx-auto px-4 sm:px-6 py-10">
    <h1 class="font-display text-3xl sm:text-4xl text-paper mb-2">{{ collection.name }}</h1>
    <p class="text-sm text-mute mb-8">{{ collection.description }}</p>
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
      <ProductCard v-for="p in productsData?.items" :key="p.id" :product="p" />
    </div>
    <p v-if="productsData?.items.length === 0" class="text-center text-mute py-16">No perfumes in this collection yet.</p>
  </div>
</template>
