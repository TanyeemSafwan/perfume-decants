<script setup lang="ts">
const config = useRuntimeConfig().public

const { data } = await useFetch('/api/products', { query: { pageSize: 8 } })
const { data: collectionsData } = await useFetch('/api/collections')

const unsplash = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`
const heroPhoto = '1622618991746-fe6004db3a47'

const promises = [
  { icon: 'lucide:badge-check', title: 'Authentic bottles only', text: 'Poured from retail-bought originals' },
  { icon: 'lucide:banknote', title: 'Cash on Delivery', text: 'No advance payment' },
  { icon: 'lucide:phone-call', title: 'We call to confirm', text: 'Before anything ships' },
  { icon: 'lucide:truck', title: 'Delivery in 2–4 days', text: 'Anywhere in Bangladesh' },
]

const steps = [
  { icon: 'lucide:flask-conical', title: 'Pick your sizes', text: 'Choose a perfume and how many ml you want. Each one shows its own sizes and prices.' },
  { icon: 'lucide:map-pin', title: 'Tell us where', text: 'Add your name, phone and address. No account needed, and we call to confirm.' },
  { icon: 'lucide:package-check', title: 'Pay at the door', text: 'Your decants arrive in 2–4 days. Pay the courier in cash.' },
]

// One picture per collection tile, in the order the collections are sorted.
const collectionPhotos = ['1458538977777-0549b2370168', '1594035910387-fea47794261f', '1608528577891-eb055944f2e7']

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
    <!-- Hero -->
    <section class="relative flex min-h-[560px] items-end bg-ink text-white md:min-h-[640px] md:items-center">
      <img
        :src="unsplash(heroPhoto, 1600)"
        :srcset="`${unsplash(heroPhoto, 800)} 800w, ${unsplash(heroPhoto, 1600)} 1600w, ${unsplash(heroPhoto, 2400)} 2400w`"
        sizes="100vw" alt="Perfume bottles catching warm afternoon light" fetchpriority="high"
        class="absolute inset-0 h-full w-full object-cover"
      >
      <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/10 md:bg-gradient-to-r md:from-black/80 md:via-black/45 md:to-transparent" />
      <div class="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div class="max-w-xl">
          <h1 class="font-display text-5xl font-extrabold leading-[0.95] text-balance sm:text-7xl">Luxury perfume, by the millilitre</h1>
          <p class="mt-5 max-w-md text-lg text-white/85">Wear Creed, Dior, Tom Ford and more before you spend on a full bottle. Authentic decants, delivered across Bangladesh.</p>
          <div class="mt-8 flex flex-col gap-3 sm:flex-row">
            <NuxtLink to="/perfumes" class="inline-flex min-h-[52px] items-center justify-center rounded-btn bg-white px-8 font-semibold text-ink hover:bg-surface">Shop perfumes</NuxtLink>
            <NuxtLink to="/order" class="inline-flex min-h-[52px] items-center justify-center rounded-btn border border-white/70 px-8 font-semibold hover:bg-white/10">Quick order</NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Promises -->
    <section class="border-b border-line bg-surface">
      <ul class="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-6 px-4 py-7 sm:px-6 lg:grid-cols-4">
        <li v-for="p in promises" :key="p.title" class="flex items-start gap-3">
          <Icon :name="p.icon" class="mt-0.5 size-6 shrink-0" />
          <div>
            <p class="text-sm font-semibold">{{ p.title }}</p>
            <p class="text-xs text-mute sm:text-sm">{{ p.text }}</p>
          </div>
        </li>
      </ul>
    </section>

    <!-- Best sellers -->
    <section v-if="data?.items?.length" class="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div class="mb-10 text-center">
        <h2 class="font-display text-3xl sm:text-5xl">Popular perfumes</h2>
        <p class="mt-3 text-mute">Try them in sizes from 1 ml.</p>
      </div>
      <div class="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
        <ProductCard v-for="p in data.items" :key="p.id" :product="p" />
      </div>
      <div class="mt-12 text-center">
        <NuxtLink to="/perfumes" class="inline-flex min-h-[52px] items-center justify-center rounded-btn border border-ink px-8 font-semibold hover:bg-ink hover:text-white">View all perfumes</NuxtLink>
      </div>
    </section>

    <!-- Collections -->
    <section v-if="collectionsData?.items?.length" class="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
      <h2 class="mb-8 text-center font-display text-3xl sm:text-5xl">Shop by collection</h2>
      <div class="grid gap-4 md:grid-cols-3 md:gap-6">
        <NuxtLink
          v-for="(c, i) in collectionsData.items" :key="c.slug" :to="`/collections/${c.slug}`"
          class="group relative flex aspect-[4/3] items-end overflow-hidden rounded-card bg-ink text-white md:aspect-[3/4]"
        >
          <img
            :src="unsplash(collectionPhotos[i % collectionPhotos.length]!, 800)" alt="" loading="lazy"
            class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
          >
          <span class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          <span class="relative block p-6">
            <span class="block font-display text-2xl sm:text-3xl">{{ c.name }}</span>
            <span class="mt-2 block text-sm text-white/80">{{ c.description }}</span>
            <span class="mt-4 inline-block border-b border-white pb-0.5 text-sm font-semibold">Shop now</span>
          </span>
        </NuxtLink>
      </div>
    </section>

    <!-- About -->
    <section class="bg-surface">
      <div class="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 md:grid-cols-2 md:gap-16">
        <img
          src="/assets/photos/img/photo-f203365015-960.jpg" alt="A dropper filling a small amber bottle by hand" loading="lazy"
          class="aspect-[4/5] w-full rounded-card object-cover md:aspect-square"
        >
        <div>
          <h2 class="font-display text-3xl leading-tight sm:text-5xl">About {{ config.storeName }}</h2>
          <p class="mt-5 text-mute-strong">A full bottle is a big spend on a scent you have only tried for a minute at a counter. A decant lets you wear it for days, at work, in the heat, in the evening, and decide properly.</p>
          <p class="mt-4 text-mute-strong">We source every bottle from verified retailers and decant by hand into clean, labelled vials. Most of our orders come through Facebook and Instagram, and this site lets you order with confidence and pay only when it reaches your door.</p>
          <NuxtLink to="/p/about" class="mt-7 inline-flex items-center gap-2 text-sm font-semibold">More about us <Icon name="lucide:arrow-right" class="size-4" /></NuxtLink>
        </div>
      </div>
    </section>

    <!-- How it works -->
    <section class="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <h2 class="mb-12 text-center font-display text-3xl sm:text-5xl">How ordering works</h2>
      <ol class="grid gap-10 md:grid-cols-3">
        <li v-for="(s, i) in steps" :key="s.title" class="text-center">
          <span class="mx-auto flex size-16 items-center justify-center rounded-full bg-ink text-white">
            <Icon :name="s.icon" class="size-7" />
          </span>
          <h3 class="mt-5 font-display text-xl">{{ i + 1 }}. {{ s.title }}</h3>
          <p class="mx-auto mt-2 max-w-xs text-sm text-mute">{{ s.text }}</p>
        </li>
      </ol>
    </section>

    <!-- FAQ -->
    <section class="border-t border-line">
      <div class="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
        <h2 class="mb-8 text-center font-display text-3xl sm:text-5xl">Questions</h2>
        <details v-for="f in faqs" :key="f.q" class="group border-b border-line">
          <summary class="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
            {{ f.q }}
            <Icon name="lucide:plus" class="size-5 shrink-0 transition-transform group-open:rotate-45" />
          </summary>
          <p class="pb-5 text-sm text-mute">{{ f.a }}</p>
        </details>
      </div>
    </section>

    <!-- Help call to action -->
    <section class="relative bg-ink text-white">
      <img :src="unsplash('1592945403244-b3fbafd7f539', 1600)" alt="" loading="lazy" class="absolute inset-0 h-full w-full object-cover">
      <div class="absolute inset-0 bg-black/65" />
      <div class="relative mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 sm:py-28">
        <h2 class="font-display text-3xl sm:text-5xl">Not sure what to try?</h2>
        <p class="mt-4 text-white/85">Tell us what you usually wear and we will suggest a few decants.</p>
        <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a v-if="config.messengerUrl" :href="config.messengerUrl" target="_blank" rel="noopener" class="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-btn bg-white px-8 font-semibold text-ink hover:bg-surface">
            <Icon name="lucide:message-circle" class="size-5" /> Message us
          </a>
          <a :href="`tel:${config.storePhone}`" class="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-btn border border-white/70 px-8 font-semibold hover:bg-white/10">
            <Icon name="lucide:phone" class="size-5" /> {{ config.storePhone }}
          </a>
        </div>
      </div>
    </section>
  </div>
</template>
