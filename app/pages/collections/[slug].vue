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
  <div v-if="collection">
    <section class="grid bg-surface md:grid-cols-2">
      <div class="order-last flex flex-col justify-center px-4 py-10 sm:px-8 md:order-first md:py-16 xl:pl-[max(2rem,calc((100vw-84rem)/2+2rem))]">
        <h1 class="font-display text-4xl leading-[1.05] text-balance sm:text-6xl">{{ collection.name }}</h1>
        <p class="mt-5 max-w-md text-lg text-mute-strong">{{ collection.description }}</p>
      </div>
      <img :src="collectionPhoto(collection, 0, 1400)" alt="" class="aspect-[16/10] h-full w-full object-cover md:aspect-auto md:h-[460px]">
    </section>
    <div class="wrap py-12 sm:py-16">
      <div class="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        <ProductCard v-for="(p, i) in productsData?.items" :key="p.id" v-reveal="i % 4" :product="p" />
      </div>
      <p v-if="productsData?.items.length === 0" class="py-16 text-center text-mute">No perfumes in this collection yet.</p>
    </div>
  </div>
</template>
