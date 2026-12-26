<script setup lang="ts">
const props = defineProps<{ products: any[] }>()
const scent = ref<Family | ''>('')
const options = computed(() => {
  const present = new Set(props.products.map((p) => scentFamily(p.notes)))
  return (Object.keys(families) as Family[]).filter((f) => present.has(f))
})
const shown = computed(() => props.products.filter((p) => !scent.value || scentFamily(p.notes) === scent.value))

const rail = ref<HTMLElement>()
function pick(f: Family | '') {
  scent.value = f
  rail.value?.scrollTo({ left: 0 })
}
function slide(by: number) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  rail.value?.scrollBy({ left: by * rail.value.clientWidth * 0.7, behavior: calm ? 'auto' : 'smooth' })
}
</script>

<template>
  <section aria-labelledby="scent-title">
    <div v-reveal class="wrap flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
      <h2 id="scent-title" class="font-display text-4xl leading-none sm:text-6xl lg:shrink-0 lg:whitespace-nowrap lg:text-5xl xl:text-6xl">Find your scent</h2>
      <div class="-mx-4 flex gap-1.5 overflow-x-auto px-4 hide-scrollbar sm:mx-0 sm:px-0" role="group" aria-label="Scent">
        <button
          type="button" :aria-pressed="!scent" class="press min-h-[46px] shrink-0 rounded-full px-5 font-medium" :class="!scent ? 'bg-ink text-white' : 'bg-surface hover:bg-surface-raised'"
          @click="pick('')"
        >Everything</button>
        <button
          v-for="f in options" :key="f" type="button" :aria-pressed="scent === f" class="press flex min-h-[46px] shrink-0 items-center gap-2.5 rounded-full pl-2 pr-5 font-medium"
          :class="scent === f ? 'text-white' : 'bg-surface hover:bg-surface-raised'" :style="scent === f ? { backgroundColor: families[f].field } : undefined" @click="pick(f)"
        >
          <span class="size-[30px] rounded-full" :style="{ background: `linear-gradient(${families[f].liquid} 45%, ${families[f].field} 45%)` }" />{{ families[f].label }}
        </button>
      </div>
    </div>

    <ul ref="rail" class="rail mt-8 flex snap-x gap-3 overflow-x-auto pb-2 hide-scrollbar sm:mt-10">
      <li v-for="(p, i) in shown" :key="scent + p.id" class="w-[72vw] max-w-[360px] shrink-0 snap-start sm:w-[330px]" :class="scent ? 'enter' : ''" :style="{ '--i': Math.min(i, 4) }">
        <ProductCard :product="p" />
      </li>
    </ul>

    <div class="wrap mt-6 flex items-center justify-between">
      <NuxtLink to="/perfumes" class="press inline-flex min-h-[50px] items-center gap-2 rounded-full bg-ink px-7 font-semibold text-white hover:bg-gold-soft">All perfumes</NuxtLink>
      <div class="hidden gap-1.5 sm:flex">
        <button type="button" aria-label="Scroll back" class="press flex size-[50px] items-center justify-center rounded-full bg-surface hover:bg-surface-raised" @click="slide(-1)"><Icon name="lucide:arrow-left" class="size-5" /></button>
        <button type="button" aria-label="Scroll on" class="press flex size-[50px] items-center justify-center rounded-full bg-surface hover:bg-surface-raised" @click="slide(1)"><Icon name="lucide:arrow-right" class="size-5" /></button>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Starts on the page margin and runs off the edge of the screen. */
.rail { --edge: max(1rem, calc((100vw - 84rem) / 2 + 2rem)); padding-inline: var(--edge); scroll-padding-inline: var(--edge); }
@media (min-width: 640px) { .rail { --edge: max(2rem, calc((100vw - 84rem) / 2 + 2rem)); } }
</style>
