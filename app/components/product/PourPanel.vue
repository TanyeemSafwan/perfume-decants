<script setup lang="ts">
/** The homepage's ordering tool: pick a perfume, pour a size, add it. Stacked on phones, three columns on a computer. */
const props = defineProps<{ products: any[] }>()
const { formatMoney } = useMoney()
const addToBag = useAddToBag()

const at = ref(0)
const product = computed(() => props.products[at.value])
const variants = computed(() => sizesOf(product.value))
const startSize = () => Math.max(0, variants.value.findIndex((v: any) => v.isDefault))
const size = ref(startSize())
const variant = computed(() => variants.value[size.value] ?? variants.value[0])
const family = computed(() => scentFamily(product.value.notes))

function step(by: number) {
  at.value = (at.value + by + props.products.length) % props.products.length
  size.value = startSize()
  added.value = false
}

const added = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
function add() {
  addToBag(product.value, variant.value)
  added.value = true
  clearTimeout(timer)
  timer = setTimeout(() => { added.value = false }, 1600)
}
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <section class="scent-field flex flex-col p-5 text-white sm:p-7 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-[1fr_auto_auto] lg:gap-x-[6vw] lg:p-14" :style="{ backgroundColor: families[family].field }" aria-label="Pour a decant">
    <div class="flex items-center gap-2 lg:row-span-3 lg:flex-wrap lg:content-between">
      <NuxtLink :to="`/perfumes/${product.slug}`" class="min-w-0 grow lg:basis-full" aria-live="polite">
        <span class="block truncate text-sm text-white/75 lg:text-lg">{{ product.brand }}</span>
        <span class="block truncate text-xl font-semibold leading-tight lg:mt-2 lg:whitespace-normal lg:text-balance lg:font-display lg:text-5xl lg:leading-[1.04] xl:text-6xl">{{ product.name }}</span>
        <span v-if="product.shortDescription" class="mt-5 hidden max-w-xs text-lg leading-snug text-white/85 lg:block">{{ product.shortDescription }}</span>
      </NuxtLink>
      <button type="button" aria-label="Previous perfume" class="press flex size-11 lg:size-14 shrink-0 items-center justify-center rounded-full bg-white/15 hover:bg-white/25" @click="step(-1)">
        <Icon name="lucide:arrow-left" class="size-5" />
      </button>
      <button type="button" aria-label="Next perfume" class="press flex size-11 lg:size-14 shrink-0 items-center justify-center rounded-full bg-white/15 hover:bg-white/25" @click="step(1)">
        <Icon name="lucide:arrow-right" class="size-5" />
      </button>
    </div>

    <div class="flex grow items-center justify-center gap-7 py-7 sm:gap-10 lg:contents">
      <PourVial v-model="size" class="h-72 lg:row-span-3 lg:h-[clamp(380px,58svh,500px)]" :sizes="variants.map((v: any) => v.sizeMl)" :family="family" :name="product.name" />
      <div class="w-36 lg:w-auto">
        <p class="font-display text-6xl leading-none tabular-nums lg:text-8xl">{{ variant.sizeMl }}<span class="ml-1.5 text-2xl">ml</span></p>
        <p class="mt-4 font-medium leading-snug lg:text-xl">{{ wearTime(variant.sizeMl) }} of daily wear</p>
        <p class="mt-1 text-sm text-white/75">{{ spraysIn(variant.sizeMl) }} sprays</p>
        <p v-if="variants.length > 1" class="mt-5 flex items-center gap-2 text-sm text-white/75"><Icon name="lucide:move-vertical" class="size-4" /> Drag to pour</p>
      </div>
    </div>

    <div class="flex gap-1 rounded-full bg-black/20 p-1" role="group" aria-label="Size">
      <button
        v-for="(v, i) in variants" :key="v.id" type="button" :aria-pressed="size === i"
        class="press min-h-[42px] grow rounded-full text-sm font-semibold" :class="size === i ? 'bg-white text-ink' : 'hover:bg-white/10'"
        @click="size = i"
      >{{ v.sizeMl }} ml</button>
    </div>
    <button type="button" class="press mt-3 flex min-h-[58px] items-center justify-between rounded-full bg-juice px-7 font-semibold text-ink hover:bg-white" @click="add">
      <span class="flex items-center gap-2" aria-live="polite"><Icon v-if="added" name="lucide:check" class="pop size-5" />{{ added ? 'In your bag' : 'Add to bag' }}</span>
      <span>{{ formatMoney(variant.price) }}</span>
    </button>
  </section>
</template>
