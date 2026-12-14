<script setup lang="ts">
const route = useRoute()
const cart = useCartStore()
const { open: openCart } = useCartSheetState()
const { formatMoney } = useMoney()

const { data, error } = await useFetch(`/api/products/${route.params.slug}`)
if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Perfume not found' })
}

const product = computed(() => data.value!.product)
const related = computed(() => data.value!.related)

const selectedVariantId = ref<string | null>(
  product.value.variants.find((v: any) => v.isDefault)?.id || product.value.variants.find((v: any) => v.isAvailable)?.id || null,
)
const qty = ref(1)
const added = ref(false)

const selectedVariant = computed(() => product.value.variants.find((v: any) => v.id === selectedVariantId.value))

function addToCart() {
  if (!selectedVariant.value) return
  cart.add({
    productId: product.value.id,
    variantId: selectedVariant.value.id,
    slug: product.value.slug,
    name: product.value.name,
    brand: product.value.brand,
    imageUrl: product.value.images[0]?.url,
    sizeMl: selectedVariant.value.sizeMl,
    unitPrice: selectedVariant.value.price,
  }, qty.value)
  added.value = true
  setTimeout(() => { added.value = false }, 1500)
}

useSeoMeta({
  title: () => `${product.value.brand} ${product.value.name} Decant`,
  description: () => product.value.shortDescription,
  ogTitle: () => `${product.value.brand} ${product.value.name}`,
  ogDescription: () => product.value.shortDescription,
  ogImage: () => product.value.images[0]?.url,
})

useHead(() => ({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: `${product.value.brand} ${product.value.name}`,
      brand: product.value.brand,
      description: product.value.shortDescription,
      image: product.value.images[0]?.url,
      offers: product.value.variants.filter((v: any) => v.isAvailable).map((v: any) => ({
        '@type': 'Offer',
        price: (v.price / 100).toFixed(2),
        priceCurrency: 'BDT',
        availability: 'https://schema.org/InStock',
      })),
    }),
  }],
}))
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-28 sm:pb-12">
    <nav class="text-xs text-mute mb-6 flex items-center gap-2">
      <NuxtLink to="/perfumes" class="hover:text-gold">Perfumes</NuxtLink>
      <Icon name="lucide:chevron-right" class="size-3" />
      <span class="text-mute-strong">{{ product.name }}</span>
    </nav>

    <div class="grid md:grid-cols-2 gap-10">
      <ImageGallery :images="product.images" :alt="product.name" />

      <div>
        <p class="text-xs text-gold mb-2">{{ product.brand }} · {{ product.concentration }}</p>
        <h1 class="font-display text-3xl sm:text-4xl text-paper mb-3">{{ product.name }}</h1>
        <p class="text-sm text-mute mb-6">{{ product.shortDescription }}</p>

        <div class="mb-6">
          <p class="text-xs text-mute-strong mb-2">Select Size</p>
          <SizeSelector v-model="selectedVariantId" :variants="product.variants" />
        </div>

        <div class="flex items-center gap-4 mb-6">
          <QuantityStepper v-model="qty" />
          <PriceTag v-if="selectedVariant" :poisha="selectedVariant.price * qty" size="lg" />
        </div>

        <AppButton size="lg" block class="hidden sm:flex" :disabled="!selectedVariant" @click="addToCart">
          <Icon :name="added ? 'lucide:check' : 'lucide:shopping-bag'" class="size-4" />
          {{ added ? 'Added to Bag' : 'Add to Bag' }}
        </AppButton>

        <div class="grid grid-cols-2 gap-3 mt-4 text-xs text-mute">
          <div class="border border-line p-3">
            <p class=" text-mute-strong mb-1">Longevity</p>
            <div class="flex gap-0.5">
              <span v-for="i in 5" :key="i" class="h-1.5 w-full" :class="i <= product.longevity ? 'bg-gold' : 'bg-line'" />
            </div>
          </div>
          <div class="border border-line p-3">
            <p class=" text-mute-strong mb-1">Sillage</p>
            <div class="flex gap-0.5">
              <span v-for="i in 5" :key="i" class="h-1.5 w-full" :class="i <= product.sillage ? 'bg-gold' : 'bg-line'" />
            </div>
          </div>
        </div>

        <div class="mt-8 pt-8 border-t border-line">
          <p class="text-xs text-mute-strong mb-4">Fragrance Notes</p>
          <NotesPyramid :notes="product.notes" />
        </div>

        <div v-if="product.description" class="mt-8 pt-8 border-t border-line prose-sm">
          <p class="text-sm text-mute leading-relaxed whitespace-pre-line">{{ product.description }}</p>
        </div>
      </div>
    </div>

    <section v-if="related?.length" class="mt-16">
      <h2 class="font-display text-2xl text-paper mb-6">More from {{ product.brand }}</h2>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-8">
        <ProductCard v-for="p in related" :key="p.id" :product="p" />
      </div>
    </section>

    <!-- Sticky mobile buy bar -->
    <div class="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-line p-3 pb-safe flex items-center gap-3">
      <div class="grow min-w-0">
        <p class="text-xs text-mute truncate">{{ selectedVariant?.sizeMl }}ml selected</p>
        <PriceTag v-if="selectedVariant" :poisha="selectedVariant.price * qty" size="md" />
      </div>
      <AppButton :disabled="!selectedVariant" @click="addToCart">
        <Icon :name="added ? 'lucide:check' : 'lucide:shopping-bag'" class="size-4" />
        {{ added ? 'Added' : 'Add to Bag' }}
      </AppButton>
    </div>
  </div>
</template>
