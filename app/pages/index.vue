<script setup lang="ts">
const config = useRuntimeConfig().public

const { data } = await useFetch('/api/products', { query: { pageSize: 8 } })
const { data: collectionsData } = await useFetch('/api/collections')

const steps = [
  { title: 'Pick your size', text: 'Every perfume has its own sizes and prices, shown in ml.' },
  { title: 'We call to confirm', text: 'No account needed. We check your order and address by phone before it ships.' },
  { title: 'Pay on delivery', text: 'Your decants arrive in 2–4 days. Pay the courier in cash.' },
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
    <section class="mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 sm:px-6 md:grid-cols-2 md:gap-12 md:py-14">
      <div>
        <h1 class="font-display text-5xl leading-[1.02] text-balance lg:text-7xl">Great perfumes, a few ml at a time</h1>
        <p class="mt-5 max-w-md text-lg text-mute-strong">Authentic decants from Creed, Dior, Tom Ford and more. Try a scent properly before you buy the full bottle.</p>
        <div class="mt-7 flex flex-col gap-3 sm:flex-row">
          <NuxtLink to="/perfumes" class="inline-flex min-h-[52px] items-center justify-center rounded-btn bg-gold px-7 font-medium text-white hover:bg-gold-soft">Shop perfumes</NuxtLink>
          <NuxtLink to="/order" class="inline-flex min-h-[52px] items-center justify-center rounded-btn border border-line-strong bg-white px-7 font-medium hover:border-ink">Quick order</NuxtLink>
        </div>
        <p class="mt-5 text-sm text-mute">Cash on Delivery across Bangladesh</p>
      </div>
      <div class="relative aspect-[4/3] overflow-hidden rounded-card bg-surface md:aspect-[5/6] md:max-h-[600px] md:w-full">
        <img
          src="/assets/photos/img/photo-f52221802-960.jpg"
          srcset="/assets/photos/img/photo-f52221802-500.jpg 500w, /assets/photos/img/photo-f52221802-960.jpg 960w, /assets/photos/img/photo-f52221802-1280.jpg 1280w"
          sizes="(min-width: 768px) 560px, 100vw"
          alt="A glass perfume bottle on a pale wood counter"
          class="absolute inset-0 h-full w-full object-cover"
          fetchpriority="high"
        >
      </div>
    </section>

    <section v-if="data?.items?.length" class="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div class="mb-6 flex items-end justify-between gap-4">
        <h2 class="font-display text-3xl sm:text-4xl">Popular perfumes</h2>
        <NuxtLink to="/perfumes" class="shrink-0 text-sm font-medium text-gold hover:underline">View all</NuxtLink>
      </div>
      <div class="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
        <ProductCard v-for="p in data.items" :key="p.id" :product="p" />
      </div>
    </section>

    <section v-if="collectionsData?.items?.length" class="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h2 class="mb-6 font-display text-3xl sm:text-4xl">Shop by collection</h2>
      <div class="grid gap-4 md:grid-cols-3">
        <NuxtLink
          v-for="c in collectionsData.items" :key="c.slug" :to="`/collections/${c.slug}`"
          class="group flex flex-col rounded-card border border-line bg-white p-6 hover:border-ink"
        >
          <h3 class="font-display text-2xl">{{ c.name }}</h3>
          <p class="mt-2 grow text-sm text-mute">{{ c.description }}</p>
          <span class="mt-5 text-sm font-medium text-gold group-hover:underline">Browse collection</span>
        </NuxtLink>
      </div>
    </section>

    <section class="mt-10 bg-ink text-white">
      <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <h2 class="font-display text-3xl sm:text-4xl">How ordering works</h2>
        <ol class="mt-8 grid gap-8 md:grid-cols-3">
          <li v-for="(step, i) in steps" :key="step.title" class="border-t border-white/20 pt-5">
            <p class="font-display text-2xl">{{ i + 1 }}. {{ step.title }}</p>
            <p class="mt-2 text-sm text-white/70">{{ step.text }}</p>
          </li>
        </ol>
        <NuxtLink to="/order" class="mt-10 inline-flex min-h-[52px] items-center justify-center rounded-btn bg-white px-7 font-medium text-ink hover:bg-surface">Start your order</NuxtLink>
      </div>
    </section>
  </div>
</template>
