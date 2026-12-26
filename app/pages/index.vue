<script setup lang="ts">
const config = useRuntimeConfig().public
const { formatMoney } = useMoney()

const [productsRequest, collectionsRequest] = await Promise.all([
  useFetch('/api/products', { query: { pageSize: 12 } }),
  useFetch('/api/collections'),
])
const { data } = productsRequest
const { data: collectionsData } = collectionsRequest
useShopDown(productsRequest, collectionsRequest)
// Loaded in the browser so that it never holds up the page.
const { data: delivery } = useFetch('/api/delivery', { key: 'home-delivery', server: false, lazy: true })

const products = computed(() => (data.value?.items ?? []) as any[])
const pourable = computed(() => products.value.filter((p) => sizesOf(p).length))

const headline = ['Wear the perfume', 'before you buy', 'the bottle']
// Pictures sit inside the sentence, in place of words.
const sentence = [
  ...'We open real bottles,'.split(' '), { photo: photos.hero },
  ...'pour a few ml by hand'.split(' '), { photo: photos.pour },
  ...'and bring them to your door. You pay when they arrive.'.split(' '),
]

useSeoMeta({
  title: `${config.storeName}: perfume decants by the ml, Cash on Delivery`,
  description: 'Authentic perfume decants from Creed, Dior, Tom Ford and more, measured to the ml. Cash on Delivery across Bangladesh.',
  ogTitle: config.storeName,
  ogDescription: 'Authentic perfume decants, Cash on Delivery across Bangladesh.',
  ogType: 'website',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div>
    <!-- Hero, with the pouring tool just showing below it on a computer screen. The header floats over the hero. -->
    <div class="-mt-[68px] grid gap-3 px-3">
      <section class="panel relative isolate flex min-h-[640px] sm:min-h-[760px] lg:h-[clamp(560px,calc(100svh-120px),860px)] flex-col justify-between bg-paper-gold px-5 pb-5 pt-28 sm:px-10 sm:pb-10 lg:min-h-0 lg:px-14 lg:pb-14 lg:pt-36">
        <img
          :src="unsplash(photos.hero, 1600)"
          :srcset="[800, 1200, 1600, 2400].map((w) => `${unsplash(photos.hero, w)} ${w}w`).join(', ')"
          sizes="(min-width: 1024px) 60vw, 100vw" alt="Perfume bottles lying in warm sunlight" fetchpriority="high"
          class="hero-photo absolute inset-x-0 bottom-0 -z-10 h-[68%] w-full object-cover lg:left-auto lg:h-full lg:w-[60%]"
        >
        <div>
        <h1 class="font-display text-[length:min(calc((100vw-64px)/10.1),3.6rem)] leading-[1] lg:text-[clamp(3rem,5.4vw,6.25rem)]">
          <span v-for="(line, i) in headline" :key="line" class="enter block" :style="{ '--i': i }">{{ `${line} ` }}</span>
        </h1>
        <p class="enter mt-4 max-w-[13rem] font-medium leading-snug sm:mt-5 sm:text-lg lg:mt-7 lg:max-w-[16rem] lg:text-xl" :style="{ '--i': 3 }">Creed, Dior, Tom Ford and more, from 1 ml.</p>
        </div>
        <div class="enter" :style="{ '--i': 4 }">
          <NuxtLink to="/perfumes" class="press inline-flex min-h-[58px] items-center gap-3 whitespace-nowrap rounded-full bg-ink pl-8 pr-2 font-semibold text-white hover:bg-gold-soft">
            Shop perfumes <span class="flex size-[42px] items-center justify-center rounded-full bg-juice text-ink"><Icon name="lucide:arrow-right" class="size-5" /></span>
          </NuxtLink>
        </div>
      </section>
      <PourPanel v-if="pourable.length" :products="pourable" class="panel enter" :style="{ '--i': 5 }" />
    </div>

    <!-- What we do, in one sentence -->
    <section class="wrap py-24 sm:py-40">
      <p class="say max-w-[72rem] font-display text-[2rem] leading-[1.15] sm:text-5xl sm:leading-[1.15] lg:text-7xl lg:leading-[1.12]">
        <template v-for="(w, i) in sentence" :key="i">
          <span v-if="typeof w === 'string'" :style="{ '--i': i }">{{ `${w} ` }}</span>
          <img v-else :src="unsplash(w.photo, 400)" alt="" loading="lazy" class="mr-[0.22em] inline-block h-[0.86em] w-[1.9em] rounded-full object-cover align-[-0.1em]" :style="{ '--i': i }">
        </template>
      </p>
    </section>

    <ScentRail v-if="products.length" :products="products" />

    <!-- Collections: the one you point at opens up -->
    <section v-if="collectionsData?.items?.length" class="px-3 pt-24 sm:pt-32" aria-labelledby="collections-title">
      <h2 id="collections-title" v-reveal class="mb-8 px-1 font-display text-4xl leading-none sm:mb-10 sm:px-5 sm:text-6xl">Pick by occasion</h2>
      <div class="fan flex flex-col gap-3 lg:h-[560px] lg:flex-row">
        <NuxtLink
          v-for="(c, i) in collectionsData.items" :key="c.slug" v-reveal="i" :to="`/collections/${c.slug}`"
          class="panel group relative isolate flex h-[300px] items-end p-3 sm:h-[380px] sm:p-4 lg:h-full"
        >
          <img :src="collectionPhoto(c, i, 1400)" alt="" loading="lazy" class="absolute left-1/2 top-0 -z-10 h-full w-full max-w-none -translate-x-1/2 object-cover lg:w-[49vw]">
          <div class="flex w-full max-w-[26rem] items-center gap-4 rounded-[20px] bg-white py-3 pl-5 pr-3">
            <div class="min-w-0 grow">
              <h3 class="text-lg font-semibold leading-snug">{{ c.name }}</h3>
              <p class="truncate text-sm text-mute">{{ c.description }}</p>
            </div>
            <span class="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface transition-colors group-hover:bg-juice"><Icon name="lucide:arrow-up-right" class="size-5" /></span>
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- About and delivery -->
    <section class="grid gap-3 px-3 pt-3 lg:grid-cols-4 lg:grid-rows-[1fr_1fr]">
      <img
        v-reveal :src="unsplash(photos.about, 1400)" alt="A man's hand holding a black perfume bottle" loading="lazy"
        class="panel aspect-square h-full w-full object-cover lg:col-span-2 lg:row-span-2"
      >
      <div v-reveal="1" class="panel flex flex-col justify-between gap-8 bg-surface p-6 sm:p-9 lg:col-span-2">
        <h2 class="font-display text-3xl leading-tight sm:text-5xl">Real bottles, filled by hand</h2>
        <div>
          <p class="max-w-lg text-mute-strong sm:text-lg">A full bottle is a big spend on a scent you have only tried for a minute at a counter. We buy from verified retailers and decant into clean, labelled vials, so you can live with it first.</p>
          <NuxtLink to="/p/about" class="link mt-4 inline-block py-1 font-semibold">About {{ config.storeName }}</NuxtLink>
        </div>
      </div>
      <div v-reveal="1" class="panel flex min-h-[260px] flex-col justify-between bg-juice p-6 sm:p-8">
        <h3 class="font-display text-2xl leading-tight sm:text-3xl">Pay at the door</h3>
        <p>No advance payment. We call to confirm before anything ships, and you pay the courier in cash.</p>
      </div>
      <div v-reveal="2" class="panel flex min-h-[260px] flex-col justify-between bg-cognac p-6 text-white sm:p-8">
        <h3 class="font-display text-2xl leading-tight sm:text-3xl">2 to 4 days, anywhere in Bangladesh</h3>
        <ClientOnly>
          <p v-if="delivery" class="text-white/80">
            <template v-for="t in delivery.shippingTiers" :key="t.label">{{ t.label }} {{ formatMoney(t.fee) }}. </template>Elsewhere {{ formatMoney(delivery.defaultShippingFee) }}.
            <template v-if="delivery.freeShippingThreshold">Free over {{ formatMoney(delivery.freeShippingThreshold) }}.</template>
          </p>
        </ClientOnly>
      </div>
    </section>

    <section class="wrap grid gap-10 py-24 sm:py-32 lg:grid-cols-[1fr_1.4fr]">
      <h2 v-reveal class="font-display text-4xl leading-none sm:text-6xl">Common questions</h2>
      <FaqList v-reveal="1" />
    </section>
  </div>
</template>

<style scoped>
/* Mirrored so the empty sunlit paper sits on the left, then faded into the panel's colour. */
.hero-photo {
  scale: -1 1;
  object-position: 30% 35%;
  mask-image: linear-gradient(to bottom, transparent, #000 30%);
  animation: settle 1400ms var(--ease-out-soft);
}
@keyframes settle {
  from { transform: scale(1.04); }
}
@media (min-width: 1024px) {
  .hero-photo { object-position: 50% 42%; mask-image: linear-gradient(to left, transparent, #000 45%); }
  .fan > a { flex: 1 1 0; transition: flex-grow 700ms var(--ease-out-soft); }
  .fan:not(:hover, :focus-within) > a:first-child, .fan > a:hover, .fan > a:focus-visible { flex-grow: 1.9; }
}
</style>
