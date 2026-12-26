<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig().public
const slug = route.params.slug as string

const PAGES: Record<string, { title: string; body: string }> = {
  about: {
    title: 'About us',
    body: `${config.storeName} sells authentic perfume decants: small, accurately measured samples of full-size fragrances, so you can try a scent before committing to a full bottle. We source every bottle from verified retailers and decant by hand in clean, labeled vials.\n\nWe sell primarily through Facebook and Instagram, and this site exists so you can order with confidence: browse, pick your size, and pay only when it arrives at your door.`,
  },
  faq: {
    title: 'Common questions',
    body: faqs.map((f) => `${f.q}\n${f.a}`).join('\n\n'),
  },
  returns: {
    title: 'Returns',
    body: `Because decants are opened and filled individually for each order, we cannot accept returns on used or opened items.\n\nIf your order arrives damaged, leaking, or incorrect, contact us within 24 hours of delivery with a photo and your order number, and we'll replace it or refund you.\n\nFor Cash on Delivery orders, you may refuse delivery at the door if the package is visibly damaged — the courier will return it to us at no cost to you.`,
  },
  privacy: {
    title: 'Privacy policy',
    body: `We collect only what's needed to fulfill your order: your name, phone number, delivery address, and optionally your email. We never sell your information to third parties.\n\nYour phone number is used to confirm orders by call and to look up your order history. We use the Meta Pixel and Conversions API to measure ad performance — this may share a hashed (non-reversible) version of your phone/email with Meta for ad matching purposes, consistent with Meta's own policies.`,
  },
  contact: {
    title: 'Contact us',
    body: `Phone: ${config.storePhone}\n\nWe respond fastest on Messenger. Tap Message at the top or bottom of any page, or message our Facebook page directly.`,
  },
}

const page = PAGES[slug]
if (!page) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

useSeoMeta({ title: page.title })
</script>

<template>
  <div class="wrap grid gap-x-20 gap-y-10 py-12 sm:py-20 lg:grid-cols-[5fr_7fr]">
    <div>
      <h1 class="font-display text-4xl leading-none text-balance sm:text-7xl">{{ page.title }}</h1>
      <nav class="mt-8 hidden flex-col items-start lg:flex" aria-label="More information">
        <NuxtLink v-for="(p, key) in PAGES" :key="key" :to="`/p/${key}`" class="py-1.5 text-mute hover:text-ink" active-class="!text-ink font-medium">{{ p.title }}</NuxtLink>
      </nav>
    </div>
    <div>
      <FaqList v-if="slug === 'faq'" />
      <template v-else>
        <img
          v-if="slug === 'about'" :src="unsplash(photos.about, 1400)" alt="A man's hand holding a black perfume bottle"
          class="panel mb-10 aspect-[4/3] w-full object-cover"
        >
        <div class="max-w-prose whitespace-pre-line text-lg leading-relaxed text-mute-strong">{{ page.body }}</div>
      </template>
    </div>
  </div>
</template>
