<script setup lang="ts">
const sizes = [1, 3, 5, 10]
</script>

<template>
  <section class="bg-cognac text-white">
    <div class="wrap grid items-end gap-x-16 gap-y-12 py-16 sm:py-24 lg:grid-cols-[5fr_7fr]">
      <div v-reveal class="lg:self-center">
        <h2 class="font-display text-3xl leading-tight text-balance sm:text-5xl">How long does 3 ml last?</h2>
        <p class="mt-5 max-w-md text-white/75 sm:text-lg">About a week of daily wear. That is enough to try a perfume at work, on a hot afternoon and on an evening out before you spend on the full bottle.</p>
        <p class="mt-5 text-sm text-white/60">Based on 4 sprays a day, at about 0.1 ml a spray.</p>
      </div>

      <!-- Every tube holds 10 ml and is filled to scale. -->
      <ul class="grid grid-cols-4 gap-3 sm:gap-8">
        <li v-for="ml in sizes" :key="ml">
          <div class="relative mx-auto h-56 w-full max-w-[92px] overflow-hidden rounded-b-full border border-t-0 border-white/40 sm:h-80" aria-hidden="true">
            <div class="juice absolute inset-x-0 bottom-0 origin-bottom" :style="{ height: `${ml * 9}%` }" />
          </div>
          <p class="mt-5 text-center font-display text-xl sm:text-3xl">{{ ml }} ml</p>
          <p class="mt-2 text-center text-xs sm:text-base">{{ wearTime(ml) }}</p>
          <p class="text-center text-xs text-white/60 sm:text-sm">{{ spraysIn(ml) }} sprays</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.juice {
  background: linear-gradient(to right, #c9781d, #f2b754 35%, #eba53d 60%, #b9681a);
  border-top: 2px solid #ffdc9a;
}
/* The tubes fill as they scroll into view. Browsers without this feature simply show them full. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .juice {
      animation: pour linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 45%;
    }
  }
}
@keyframes pour {
  from { transform: scaleY(0); }
}
</style>
