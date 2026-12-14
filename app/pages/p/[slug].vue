<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig().public
const slug = route.params.slug as string

const PAGES: Record<string, { title: string; body: string }> = {
  about: {
    title: 'About Us',
    body: `${config.storeName} sells authentic perfume decants — small, accurately measured samples of full-size fragrances — so you can try a scent before committing to a full bottle. We source every bottle from verified retailers and decant by hand in clean, labeled vials.\n\nWe sell primarily through Facebook and Instagram, and this site exists so you can order with confidence: browse, pick your size, and pay only when it arrives at your door.`,
  },
  faq: {
    title: 'Frequently Asked Questions',
    body: faqs.map((f) => `${f.q}\n${f.a}`).join('\n\n'),
  },
  returns: {
    title: 'Returns Policy',
    body: `Because decants are opened and filled individually for each order, we cannot accept returns on used or opened items.\n\nIf your order arrives damaged, leaking, or incorrect, contact us within 24 hours of delivery with a photo and your order number, and we'll replace it or refund you.\n\nFor Cash on Delivery orders, you may refuse delivery at the door if the package is visibly damaged — the courier will return it to us at no cost to you.`,
  },
  privacy: {
    title: 'Privacy Policy',
    body: `We collect only what's needed to fulfill your order: your name, phone number, delivery address, and optionally your email. We never sell your information to third parties.\n\nYour phone number is used to confirm orders by call and to look up your order history. We use the Meta Pixel and Conversions API to measure ad performance — this may share a hashed (non-reversible) version of your phone/email with Meta for ad matching purposes, consistent with Meta's own policies.`,
  },
  contact: {
    title: 'Contact Us',
    body: `Phone: ${config.storePhone}\n\nWe respond fastest on Messenger — tap the chat button in the corner of any page, or message our Facebook page directly.`,
  },
}

const page = PAGES[slug]
if (!page) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

useSeoMeta({ title: page.title })
</script>

<template>
  <div class="max-w-2xl mx-auto px-4 py-12 sm:py-16">
    <h1 class="font-display text-3xl text-paper mb-6">{{ page.title }}</h1>
    <div class="prose-sm text-mute text-sm leading-relaxed whitespace-pre-line space-y-4">{{ page.body }}</div>
  </div>
</template>
