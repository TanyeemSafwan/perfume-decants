<script setup lang="ts">
const route = useRoute()
const addToBag = useAddToBag()
const router = useRouter()

const { data, error } = await useFetch(`/api/products/${route.params.slug}`)
if (isOutage(error.value)) {
  throw createError({ statusCode: 503, statusMessage: 'The shop is temporarily unavailable. Please reload in a moment.' })
}
if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Perfume not found' })
}

const product = computed(() => data.value!.product)
const related = computed(() => data.value!.related)

const sizes = computed(() => sizesOf(product.value))
const size = ref(Math.max(0, sizes.value.findIndex((v: any) => v.isDefault)))
const selectedVariant = computed(() => sizes.value[size.value])
const qty = ref(1)
const added = ref(false)

const family = computed(() => scentFamily(product.value.notes))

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

const strength = computed(() => [{ l: 'How long it lasts', v: product.value.longevity }, { l: 'How far it carries', v: product.value.sillage }])
const config = useRuntimeConfig().public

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
  <div class="px-3 pt-3">
    <div class="grid gap-3 lg:grid-cols-2">
      <div class="lg:sticky lg:top-[92px] lg:h-[calc(100svh-104px)] lg:self-start">
        <ImageGallery v-if="mainPhoto(product)" :images="product.images" :alt="product.name" />
        <PerfumeArt v-else class="panel aspect-[4/5] lg:aspect-auto lg:h-full" :brand="product.brand" :name="product.name" :family="family" />
      </div>

      <div class="grid content-start gap-3">
        <!-- The whole block takes the colour of the scent. -->
        <section class="panel p-6 text-white sm:p-9" :style="{ backgroundColor: families[family].field }">
          <p class="text-white/75">{{ product.brand }}</p>
          <h1 class="mt-1 font-display text-4xl leading-[1.02] text-balance sm:text-6xl">{{ product.name }}</h1>
          <p class="mt-4 max-w-md text-lg leading-snug">{{ product.shortDescription }}</p>
          <p class="mt-3 text-sm text-white/75">{{ genderLabel }}, {{ product.concentration }}</p>

          <div v-if="selectedVariant" class="mt-8 flex items-stretch gap-5 sm:gap-10">
            <PourVial v-model="size" class="h-72 shrink-0 self-center sm:h-80" :sizes="sizes.map((v) => v.sizeMl)" :family="family" :name="product.name" />
            <!-- Largest at the top, the way the vial fills. -->
            <div class="flex min-w-0 grow flex-col-reverse justify-center gap-2" role="group" aria-label="Size">
              <button
                v-for="(v, i) in sizes" :key="v.id" type="button" :aria-pressed="size === i"
                class="press flex min-h-[62px] items-center justify-between gap-3 rounded-[20px] px-4 text-left sm:px-5" :class="size === i ? 'bg-white text-ink' : 'bg-white/10 hover:bg-white/20'"
                @click="size = i"
              >
                <span>
                  <span class="block font-display text-xl leading-tight">{{ v.sizeMl }} ml</span>
                  <span class="block text-xs sm:text-sm" :class="size === i ? 'text-mute' : 'text-white/75'">{{ wearTime(v.sizeMl) }}</span>
                </span>
                <PriceTag :poisha="v.price" size="md" />
              </button>
            </div>
          </div>
          <p v-else class="mt-8 text-lg">This perfume is sold out right now.</p>

          <div class="mt-7 hidden items-center gap-2 sm:flex">
            <QuantityStepper v-model="qty" />
            <AppButton size="lg" variant="juice" class="grow whitespace-nowrap" :disabled="!selectedVariant" @click="addToCart">
              <Icon v-if="added" name="lucide:check" class="pop size-5" /> {{ added ? 'In your bag' : 'Add to bag' }}
            </AppButton>
            <AppButton size="lg" variant="clear" class="whitespace-nowrap" :disabled="!selectedVariant" @click="buyNow">Buy now</AppButton>
          </div>
          <div class="mt-6 flex items-center justify-between sm:hidden">
            <span>How many?</span><QuantityStepper v-model="qty" />
          </div>
        </section>

        <section v-if="product.notes" class="panel bg-surface p-6 sm:p-9">
          <h2 class="font-display text-2xl sm:text-3xl">How it smells</h2>
          <NotesPyramid class="mt-6" :notes="product.notes" :family="family" />
          <p v-if="product.description" class="mt-7 max-w-prose whitespace-pre-line text-mute-strong">{{ product.description }}</p>
        </section>

        <div class="grid gap-3 sm:grid-cols-2">
          <div v-for="m in strength" :key="m.l" class="panel bg-surface p-6 sm:p-7">
            <p class="font-medium">{{ m.l }}</p>
            <div class="mt-5 flex gap-1.5" role="img" :aria-label="`${m.v} out of 5`">
              <span v-for="n in 5" :key="n" class="h-9 grow rounded-full" :class="n <= m.v ? '' : 'bg-surface-raised'" :style="n <= m.v ? { backgroundColor: families[family].field } : undefined" />
            </div>
          </div>
        </div>

        <section class="panel bg-juice p-6 sm:p-9">
          <h2 class="font-display text-2xl sm:text-3xl">Pay when it arrives</h2>
          <p class="mt-3 max-w-md">Poured by hand from an authentic bottle and delivered in 2 to 4 days. Cash on Delivery across Bangladesh.</p>
          <a v-if="config.messengerUrl" :href="config.messengerUrl" target="_blank" rel="noopener" class="link mt-4 inline-block py-1 font-semibold">Ask us about this perfume</a>
        </section>
      </div>
    </div>

    <section v-if="related?.length" class="pt-20 sm:pt-28">
      <h2 class="mb-6 px-1 font-display text-3xl leading-none sm:mb-8 sm:px-5 sm:text-5xl">More from {{ product.brand }}</h2>
      <div class="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 xl:grid-cols-4">
        <ProductCard v-for="(p, i) in related" :key="p.id" v-reveal="i % 4" :product="p" />
      </div>
    </section>

    <!-- Phone: the buy bar stays in reach -->
    <div class="fixed inset-x-3 bottom-3 z-30 flex h-[68px] items-center gap-3 rounded-full bg-white p-1.5 pl-6 shadow-[0_10px_34px_-8px_#22130a80] ring-1 ring-ink/5 sm:hidden">
      <div v-if="selectedVariant" class="min-w-0 grow leading-tight">
        <p class="truncate text-sm text-mute">{{ selectedVariant.sizeMl }} ml<template v-if="qty > 1"> × {{ qty }}</template></p>
        <PriceTag :poisha="selectedVariant.price * qty" size="md" />
      </div>
      <AppButton size="lg" class="grow" :disabled="!selectedVariant" @click="addToCart">
        <Icon v-if="added" name="lucide:check" class="pop size-5" /> {{ added ? 'In your bag' : 'Add to bag' }}
      </AppButton>
    </div>
  </div>
</template>
