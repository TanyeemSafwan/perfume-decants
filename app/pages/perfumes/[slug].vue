<script setup lang="ts">
const route = useRoute()
const addToBag = useAddToBag()
const router = useRouter()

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

const family = computed(() => scentFamily(product.value.notes))
const fill = computed(() => {
  const largest = Math.max(...product.value.variants.map((v: any) => v.sizeMl))
  return 0.52 + 0.42 * ((selectedVariant.value?.sizeMl ?? largest) / largest)
})

const selectedVariant = computed(() => product.value.variants.find((v: any) => v.id === selectedVariantId.value))

function addToCart() {
  if (!selectedVariant.value) return
  addToBag(product.value, selectedVariant.value, qty.value)
  added.value = true
  setTimeout(() => { added.value = false }, 1500)
}

function buyNow() {
  if (!selectedVariant.value) return
  addToBag(product.value, selectedVariant.value, qty.value)
  router.push('/checkout')
}

const genderLabel = computed(() => ({ men: 'For men', women: 'For women' } as Record<string, string>)[product.value.gender] ?? 'Unisex')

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
  <div class="pb-28 sm:pb-0">
    <div class="wrap grid gap-x-12 gap-y-8 pb-16 pt-6 sm:pb-24 sm:pt-8 md:grid-cols-2 lg:gap-x-20">
      <nav class="flex items-center gap-2 text-sm text-mute md:col-span-2" aria-label="Breadcrumb">
        <NuxtLink to="/perfumes" class="link hover:text-ink">All perfumes</NuxtLink>
        <Icon name="lucide:chevron-right" class="size-3.5" />
        <span class="text-ink" aria-current="page">{{ product.name }}</span>
      </nav>

      <div class="md:sticky md:top-24 md:self-start">
        <ImageGallery v-if="mainPhoto(product)" :images="product.images" :alt="product.name" />
        <PerfumeArt
          v-else class="aspect-[4/5]"
          :brand="product.brand" :name="product.name" :family="family" :ml="selectedVariant?.sizeMl" :fill="fill"
        />
      </div>

      <div class="max-w-xl">
        <p class="text-lg text-mute">{{ product.brand }}</p>
        <h1 class="mt-1 font-display text-4xl leading-[1.05] text-balance sm:text-5xl">{{ product.name }}</h1>
        <p class="mt-4 text-lg text-mute-strong">{{ product.shortDescription }}</p>
        <p class="mt-2 text-sm text-mute">{{ genderLabel }}, {{ product.concentration }}</p>

        <h2 class="mb-3 mt-8 font-semibold">Choose a size</h2>
        <SizeSelector v-if="selectedVariant" v-model="selectedVariantId" :variants="product.variants" />
        <p v-else class="text-mute">This perfume is sold out right now.</p>
        <p v-if="selectedVariant" class="mt-3 text-mute" aria-live="polite">
          {{ wearTime(selectedVariant.sizeMl) }} of daily wear, around {{ spraysIn(selectedVariant.sizeMl) }} sprays.
        </p>

        <div class="mt-7 flex items-center justify-between gap-4 border-t border-line pt-5">
          <QuantityStepper v-model="qty" />
          <PriceTag v-if="selectedVariant" :poisha="selectedVariant.price * qty" size="lg" />
        </div>

        <div class="mt-5 hidden gap-3 sm:grid sm:grid-cols-2">
          <AppButton size="lg" :disabled="!selectedVariant" @click="addToCart">
            <Icon :key="String(added)" :name="added ? 'lucide:check' : 'lucide:shopping-bag'" class="size-5" :class="added ? 'pop' : ''" />
            {{ added ? 'Added to bag' : 'Add to bag' }}
          </AppButton>
          <AppButton size="lg" variant="secondary" :disabled="!selectedVariant" @click="buyNow">Buy now</AppButton>
        </div>

        <ul class="mt-7 space-y-2.5">
          <li class="flex gap-3"><Icon name="lucide:banknote" class="mt-0.5 size-5 shrink-0" /> Cash on Delivery. Pay when it arrives.</li>
          <li class="flex gap-3"><Icon name="lucide:truck" class="mt-0.5 size-5 shrink-0" /> Delivered in 2–4 days across Bangladesh.</li>
          <li class="flex gap-3"><Icon name="lucide:badge-check" class="mt-0.5 size-5 shrink-0" /> Poured by hand from an authentic bottle.</li>
        </ul>

        <template v-if="product.notes">
          <h2 class="mb-4 mt-12 font-display text-2xl">How it smells</h2>
          <NotesPyramid :notes="product.notes" />
        </template>

        <dl class="mt-8 grid grid-cols-2 gap-6">
          <div v-for="m in [{ l: 'How long it lasts', v: product.longevity }, { l: 'How far it carries', v: product.sillage }]" :key="m.l">
            <dt class="text-mute">{{ m.l }}</dt>
            <dd class="mt-2">
              <span class="block h-2.5 overflow-hidden rounded-full bg-surface-raised" aria-hidden="true">
                <span class="block h-full rounded-full bg-juice" :style="{ width: `${(m.v / 5) * 100}%` }" />
              </span>
              <span class="mt-1.5 block text-sm font-medium">{{ m.v }} out of 5</span>
            </dd>
          </div>
        </dl>

        <p v-if="product.description" class="mt-8 max-w-prose whitespace-pre-line text-mute-strong">{{ product.description }}</p>
      </div>
    </div>

    <section v-if="related?.length" class="border-t border-line">
      <div class="wrap py-16 sm:py-20">
        <h2 class="mb-8 font-display text-3xl leading-tight sm:text-4xl">More from {{ product.brand }}</h2>
        <div class="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          <ProductCard v-for="(p, i) in related" :key="p.id" v-reveal="i % 4" :product="p" />
        </div>
      </div>
    </section>

    <!-- Phone: the buy bar stays in reach -->
    <div class="pb-safe fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-line bg-white p-3 sm:hidden">
      <div v-if="selectedVariant" class="min-w-0 grow">
        <p class="truncate text-sm text-mute">{{ selectedVariant.sizeMl }} ml<template v-if="qty > 1"> × {{ qty }}</template></p>
        <PriceTag :poisha="selectedVariant.price * qty" size="md" />
      </div>
      <AppButton size="lg" class="grow" :disabled="!selectedVariant" @click="addToCart">
        <Icon :key="String(added)" :name="added ? 'lucide:check' : 'lucide:shopping-bag'" class="size-5" :class="added ? 'pop' : ''" />
        {{ added ? 'Added' : 'Add to bag' }}
      </AppButton>
    </div>
  </div>
</template>
