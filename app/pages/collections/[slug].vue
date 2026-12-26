<script setup lang="ts">
const route = useRoute()
const { data, error } = await useFetch('/api/collections')
if (isOutage(error.value)) {
  throw createError({ statusCode: 503, statusMessage: 'The shop is temporarily unavailable. Please reload in a moment.' })
}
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
  <div v-if="collection" class="px-3 pb-16">
    <!-- The header floats over the picture. -->
    <section class="panel relative isolate -mt-[68px] flex min-h-[70svh] flex-col justify-end p-3 sm:p-5">
      <img :src="collectionPhoto(collection, 0, 2000)" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover">
      <div class="max-w-2xl rounded-[22px] bg-white p-6 sm:p-9">
        <h1 class="font-display text-4xl leading-none text-balance sm:text-6xl">{{ collection.name }}</h1>
        <p class="mt-4 text-lg text-mute-strong">{{ collection.description }}</p>
      </div>
    </section>
    <div class="grid grid-cols-2 gap-2 pt-2 sm:gap-3 sm:pt-3 md:grid-cols-3 xl:grid-cols-4">
      <ProductCard v-for="(p, i) in productsData?.items" :key="p.id" v-reveal="i % 4" :product="p" />
    </div>
    <p v-if="productsData?.items.length === 0" class="py-16 text-center text-mute">No perfumes in this collection yet.</p>
  </div>
</template>
