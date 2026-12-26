<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig().public
const slug = route.params.slug as string

const tabs = [
  { slug: 'faq', title: 'Common questions' },
  { slug: 'returns', title: 'Returns' },
  { slug: 'contact', title: 'Contact us' },
  { slug: 'privacy', title: 'Privacy policy' },
]

const texts: Record<string, { title: string; text: string }[]> = {
  returns: [
    { title: 'Damaged, leaking or wrong', text: 'Contact us within 24 hours of delivery with a photo and your order number. We will replace it or refund you.' },
    { title: 'Damaged at the door', text: 'If the package is visibly damaged, you can refuse it. The courier returns it to us at no cost to you.' },
    { title: 'Opened decants', text: 'Each decant is opened and filled for your order, so we cannot accept returns on used or opened items.' },
  ],
  privacy: [
    { title: 'What we collect', text: 'Only what we need to deliver your order: your name, phone number, delivery address and, if you choose, your email. We never sell your information to third parties.' },
    { title: 'Your phone number', text: 'We use it to confirm orders by call and to look up your order history.' },
    { title: 'Advertising', text: "We use the Meta Pixel and Conversions API to measure how our ads perform. This may share a hashed (non-reversible) version of your phone or email with Meta to match ads, in line with Meta's own policies." },
  ],
}

const page = tabs.find((t) => t.slug === slug)
if (!page) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

useSeoMeta({ title: page.title })
</script>

<template>
  <div v-if="page" class="px-3 pb-10 pt-8 sm:pt-12">
    <nav class="-mx-3 flex gap-1.5 overflow-x-auto px-4 hide-scrollbar sm:px-8" aria-label="Help pages">
      <NuxtLink
        v-for="t in tabs" :key="t.slug" :to="`/p/${t.slug}`" class="press flex min-h-[46px] shrink-0 items-center rounded-full px-5 font-medium"
        :class="t.slug === slug ? 'bg-ink text-white' : 'bg-surface hover:bg-surface-raised'"
      >{{ t.title }}</NuxtLink>
    </nav>

    <h1 class="px-1 pb-8 pt-12 font-display text-4xl leading-none text-balance sm:px-5 sm:pb-12 sm:pt-20 sm:text-7xl">{{ page.title }}</h1>

    <FaqList v-if="slug === 'faq'" />

    <div v-else-if="slug === 'contact'" class="grid gap-3 md:grid-cols-2">
      <a v-if="config.messengerUrl" :href="config.messengerUrl" target="_blank" rel="noopener" class="panel group flex min-h-[260px] flex-col justify-between bg-paper-gold p-6 sm:p-9">
        <Icon name="lucide:message-circle" class="size-9" />
        <span><span class="block font-display text-3xl leading-tight sm:text-4xl">Message us</span><span class="mt-2 block">On Messenger. This is where we reply fastest.</span></span>
      </a>
      <a :href="`tel:${config.storePhone}`" class="panel flex min-h-[260px] flex-col justify-between bg-surface p-6 sm:p-9">
        <Icon name="lucide:phone" class="size-9" />
        <span><span class="block font-display text-3xl leading-tight sm:text-4xl">{{ config.storePhone }}</span><span class="mt-2 block text-mute-strong">Call us about an order or a perfume.</span></span>
      </a>
    </div>

    <div v-else class="grid gap-3 lg:grid-cols-3">
      <section v-for="b in texts[slug]" :key="b.title" class="panel flex flex-col gap-4 bg-surface p-6 sm:p-9 lg:min-h-[320px] lg:justify-between">
        <h2 class="font-display text-2xl leading-tight sm:text-3xl">{{ b.title }}</h2>
        <p class="text-mute-strong sm:text-lg">{{ b.text }}</p>
      </section>
    </div>
  </div>
</template>
