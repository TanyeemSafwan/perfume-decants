<script setup lang="ts">
const config = useRuntimeConfig().public

const steps = [
  { title: 'We buy the bottle', text: 'Every bottle comes from a verified retailer. We never sell clones or first copies.' },
  { title: 'We pour it by hand', text: 'Your size is measured to the ml and goes into a clean, labelled vial.' },
  { title: 'You pay at the door', text: 'We call to confirm, the courier brings it in 2 to 4 days, and you pay in cash when it arrives.' },
]

useSeoMeta({
  title: 'About us',
  description: `${config.storeName} pours authentic perfume into small vials, so you can try a scent before buying a full bottle.`,
})
</script>

<template>
  <div class="px-3 pb-16 sm:pb-24">
    <div class="grid gap-6 px-1 pb-10 pt-10 sm:px-5 sm:pb-14 sm:pt-16 lg:grid-cols-[1.9fr_1fr] lg:items-end lg:gap-16">
      <h1 class="font-display text-4xl leading-[1.02] text-balance sm:text-6xl xl:text-7xl">We buy the full bottle so you can try a little</h1>
      <p class="max-w-md text-lg text-mute-strong">{{ config.storeName }} sells decants: small vials of authentic perfume, poured from the original bottle. Wear one for a few days before you spend on a full bottle.</p>
    </div>

    <!-- Tall pictures at a tall shape, so every bottle is seen whole -->
    <div class="grid grid-cols-2 gap-2 sm:gap-3 lg:h-[clamp(440px,62svh,620px)] lg:grid-cols-[1.5fr_1fr_1fr]">
      <img
        :src="unsplash(photos.about, 1400)" alt="A man's hand holding a black perfume bottle"
        class="panel col-span-2 aspect-[5/4] h-full w-full object-cover object-[50%_52%] lg:col-span-1 lg:aspect-auto"
      >
      <img :src="unsplash(photos.pour, 900)" alt="An amber perfume bottle covered in water drops" class="panel aspect-[3/4] h-full w-full object-cover object-[50%_45%] lg:aspect-auto">
      <img :src="unsplash(photos.satin, 900)" alt="A round perfume bottle resting on satin" class="panel aspect-[3/4] h-full w-full object-cover object-[50%_48%] lg:aspect-auto">
    </div>

    <section v-reveal class="panel mt-2 bg-surface p-6 sm:mt-3 sm:p-10" aria-labelledby="how-title">
      <h2 id="how-title" class="font-display text-3xl leading-tight sm:text-5xl">From our bottle to your door</h2>
      <ul class="mt-6 grid gap-x-10 sm:mt-14 lg:grid-cols-3">
        <li v-for="s in steps" :key="s.title" class="border-t border-line-strong pb-7 pt-5 last:pb-0 lg:pb-0">
          <h3 class="text-xl font-semibold">{{ s.title }}</h3>
          <p class="mt-2 max-w-sm text-mute-strong">{{ s.text }}</p>
        </li>
      </ul>
    </section>

    <section v-reveal class="px-1 pt-20 sm:px-5 sm:pt-28">
      <h2 class="max-w-4xl font-display text-3xl leading-tight text-balance sm:text-5xl">We sell mostly on Facebook and Instagram. This site is here to make ordering easy.</h2>
      <div class="mt-8 flex flex-wrap gap-2">
        <NuxtLink to="/perfumes" class="press inline-flex min-h-[54px] items-center rounded-full bg-ink px-7 font-semibold text-white hover:bg-gold-soft">Shop perfumes</NuxtLink>
        <NuxtLink to="/p/faq" class="press inline-flex min-h-[54px] items-center rounded-full bg-surface px-7 font-semibold hover:bg-surface-raised">Common questions</NuxtLink>
      </div>
    </section>
  </div>
</template>
