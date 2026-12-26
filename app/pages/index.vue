<script setup lang="ts">
const config = useRuntimeConfig().public

// One large card and eight small ones fill the grid exactly.
const { data } = await useFetch('/api/products', { query: { pageSize: 9 } })
const { data: collectionsData } = await useFetch('/api/collections')

const headline = ['Wear the', 'perfume', 'before you', 'buy the bottle']

const promises = [
  { title: 'Authentic bottles only', text: 'Poured from retail-bought originals' },
  { title: 'Cash on Delivery', text: 'No advance payment' },
  { title: 'We call to confirm', text: 'Before anything ships' },
  { title: 'Delivery in 2–4 days', text: 'Anywhere in Bangladesh' },
]

const steps = [
  { title: 'Pick your sizes', text: 'Choose a perfume and how many ml you want. Each one shows its own sizes and prices.' },
  { title: 'Tell us where', text: 'Add your name, phone and address. No account needed.' },
  { title: 'Pay at the door', text: 'We call to confirm, then your decants arrive in 2–4 days. Pay the courier in cash.' },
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
    <!-- Hero: the page takes the colour of the paper in the photograph, so the two run together. -->
    <section class="relative overflow-hidden bg-paper-gold">
      <div class="wrap relative z-10 pb-6 pt-12 sm:pt-16 lg:flex lg:min-h-[min(82svh,760px)] lg:items-center lg:py-16">
        <div class="max-w-[42rem]">
          <h1 class="font-display text-[2.5rem] leading-[1.02] sm:text-6xl xl:text-7xl">
            <span v-for="(line, i) in headline" :key="line" class="enter block" :style="{ '--i': i }">{{ `${line} ` }}</span>
          </h1>
          <p class="enter mt-6 max-w-md text-lg leading-snug" :style="{ '--i': 4 }">Creed, Dior, Tom Ford and more, poured from authentic bottles into vials from 1 ml.</p>
          <div class="enter mt-8 flex flex-wrap gap-3" :style="{ '--i': 5 }">
            <NuxtLink to="/perfumes" class="press inline-flex min-h-[54px] items-center bg-ink px-8 font-semibold text-white hover:bg-gold-soft">Shop perfumes</NuxtLink>
            <NuxtLink to="/order" class="press inline-flex min-h-[54px] items-center border border-ink px-8 font-semibold hover:bg-ink hover:text-white">Quick order</NuxtLink>
          </div>
        </div>
      </div>
      <img
        :src="unsplash(photos.hero, 1600)"
        :srcset="[800, 1200, 1600, 2400].map((w) => `${unsplash(photos.hero, w)} ${w}w`).join(', ')"
        sizes="(min-width: 1024px) 72vw, 100vw" alt="Perfume bottles lying in warm sunlight" fetchpriority="high"
        class="hero-photo aspect-[5/4] w-full object-cover lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:h-full lg:w-[72%]"
      >
    </section>

    <!-- Promises -->
    <section class="border-b border-line" aria-label="Why order here">
      <ul class="wrap grid grid-cols-2 gap-x-6 gap-y-5 py-7 lg:grid-cols-4">
        <li v-for="p in promises" :key="p.title">
          <p class="font-semibold">{{ p.title }}</p>
          <p class="text-sm text-mute">{{ p.text }}</p>
        </li>
      </ul>
    </section>

    <!-- Popular -->
    <section v-if="data?.items?.length" class="wrap py-16 sm:py-24">
      <div v-reveal class="mb-8 flex flex-col gap-4 sm:mb-10 lg:flex-row lg:items-end lg:justify-between">
        <h2 class="font-display text-3xl leading-tight sm:text-5xl">Popular perfumes</h2>
        <nav class="flex gap-6 text-sm font-medium" aria-label="Shop by">
          <NuxtLink to="/perfumes?gender=men" class="link py-2">Men</NuxtLink>
          <NuxtLink to="/perfumes?gender=women" class="link py-2">Women</NuxtLink>
          <NuxtLink to="/perfumes?gender=unisex" class="link py-2">Unisex</NuxtLink>
          <NuxtLink to="/perfumes" class="link py-2">View all</NuxtLink>
        </nav>
      </div>
      <div class="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        <ProductCard v-for="(p, i) in data.items" :key="p.id" v-reveal="i % 4" :product="p" :large="i === 0" />
      </div>
    </section>

    <SizeGuide />

    <!-- Collections -->
    <section v-if="collectionsData?.items?.length" class="wrap py-16 sm:py-24">
      <h2 v-reveal class="mb-8 font-display text-3xl leading-tight sm:mb-10 sm:text-5xl">Collections</h2>
      <div class="grid gap-x-6 gap-y-10 md:grid-cols-4">
        <NuxtLink
          v-for="(c, i) in collectionsData.items" :key="c.slug" v-reveal="i % 3" :to="`/collections/${c.slug}`"
          class="group block" :class="i % 3 === 0 ? 'md:col-span-2' : ''"
        >
          <div class="aspect-[4/3] overflow-hidden bg-surface md:aspect-auto md:h-[clamp(320px,38vw,540px)]">
            <img
              :src="collectionPhoto(c, i, 1200)" :alt="`${c.name} collection`" loading="lazy"
              class="h-full w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
            >
          </div>
          <h3 class="mt-4 text-xl font-medium underline-offset-4 group-hover:underline">{{ c.name }}</h3>
          <p class="mt-1 max-w-sm text-mute">{{ c.description }}</p>
        </NuxtLink>
      </div>
    </section>

    <!-- About -->
    <section class="grid bg-surface md:grid-cols-2">
      <img
        :src="unsplash(photos.about, 1400)" alt="A man's hand holding a black perfume bottle" loading="lazy"
        class="aspect-square h-full w-full object-cover md:aspect-auto md:min-h-[600px]"
      >
      <div v-reveal class="flex max-w-[42rem] flex-col justify-center px-4 py-14 sm:px-8 md:px-12 lg:px-20">
        <h2 class="font-display text-3xl leading-tight sm:text-5xl">Real bottles, filled by hand</h2>
        <p class="mt-6 text-mute-strong sm:text-lg">A full bottle is a big spend on a scent you have only tried for a minute at a counter. A decant lets you live with it first.</p>
        <p class="mt-4 text-mute-strong sm:text-lg">We source every bottle from verified retailers and decant by hand into clean, labelled vials. You pay only when it reaches your door.</p>
        <NuxtLink to="/p/about" class="link mt-7 self-start py-1 font-semibold">About {{ config.storeName }}</NuxtLink>
      </div>
    </section>

    <!-- Ordering and questions -->
    <section class="wrap grid gap-x-20 gap-y-16 py-16 sm:py-24 lg:grid-cols-2">
      <div v-reveal>
        <h2 class="font-display text-3xl leading-tight sm:text-4xl">How ordering works</h2>
        <ol class="mt-8 border-t border-line">
          <li v-for="(s, i) in steps" :key="s.title" class="grid grid-cols-[3rem_1fr] border-b border-line py-6">
            <span class="font-display text-2xl leading-none" aria-hidden="true">{{ i + 1 }}</span>
            <div>
              <h3 class="text-lg font-semibold leading-none">{{ s.title }}</h3>
              <p class="mt-2.5 text-mute">{{ s.text }}</p>
            </div>
          </li>
        </ol>
      </div>
      <div v-reveal="1">
        <h2 class="font-display text-3xl leading-tight sm:text-4xl">Common questions</h2>
        <FaqList class="mt-8" />
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Mirrored so the empty sunlit paper sits behind the headline, then faded into the page colour. */
.hero-photo {
  scale: -1 1;
  animation: settle 1400ms var(--ease-out-soft);
  mask-image: linear-gradient(to bottom, transparent, #000 30%);
}
@keyframes settle {
  from { transform: scale(1.04); }
}
@media (min-width: 1024px) {
  .hero-photo { mask-image: linear-gradient(to left, transparent, #000 45%); }
}
</style>
