<script setup lang="ts">
const config = useRuntimeConfig().public
const cart = useCartStore()
const addToBag = useAddToBag()
const { formatMoney } = useMoney()

const { data } = await useFetch('/api/products', { query: { pageSize: 60 } })
const { data: collectionsData } = await useFetch('/api/collections')

const products = computed<any[]>(() =>
  (data.value?.items ?? [])
    .map((p: any) => ({
      ...p,
      family: scentFamily(p.notes),
      sizes: p.variants.filter((v: any) => v.isAvailable).sort((a: any, b: any) => a.sizeMl - b.sizeMl),
    }))
    .filter((p: any) => p.sizes.length),
)

// The counter at the top: one perfume and one size at a time.
const onCounter = computed(() => products.value.slice(0, 5))
const pickedId = ref<string>()
const sizeId = ref<string | null>(null)
const picked = computed(() => onCounter.value.find((p) => p.id === pickedId.value) ?? onCounter.value[0])
const size = computed(() =>
  picked.value?.sizes.find((v: any) => v.id === sizeId.value) ?? picked.value?.sizes[Math.min(1, picked.value.sizes.length - 1)],
)
const fill = computed(() => 0.52 + 0.42 * (size.value.sizeMl / picked.value.sizes.at(-1).sizeMl))

function pick(id: string) {
  pickedId.value = id
  sizeId.value = null
}

// The price list below.
const familyFilter = ref<Family | ''>('')
const listed = computed(() => products.value.filter((p) => !familyFilter.value || p.family === familyFilter.value))
const columns = computed<number[]>(() =>
  [...new Set(products.value.flatMap((p) => p.sizes.map((v: any) => v.sizeMl as number)))].sort((a, b) => a - b),
)
const variantOf = (p: any, ml: number) => p.sizes.find((v: any) => v.sizeMl === ml)
// The saved bag only exists in the browser; reading it before mount would not match the server's HTML.
const mounted = ref(false)
onMounted(() => { mounted.value = true })
const inBag = (p: any, v: any) => (mounted.value ? cart.findLine(p.id, v.id)?.qty ?? 0 : 0)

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
    <section
      v-if="picked" class="text-white transition-colors duration-500"
      :style="{ backgroundColor: families[picked.family as Family].field }"
    >
      <div class="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:min-h-[640px] lg:grid-cols-[1.35fr_1fr] lg:py-14">
        <div class="flex min-w-0 flex-col justify-between gap-10">
          <div>
            <h1 class="font-display text-[2.75rem] font-extrabold leading-[0.95] text-balance sm:text-7xl">Wear it for a week before you buy the bottle.</h1>
            <p class="mt-5 max-w-md text-base text-white/80 sm:text-lg">Authentic perfume decants, filled by the ml. Pay cash when they reach you, anywhere in Bangladesh.</p>
          </div>

          <div>
            <div class="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Perfume">
              <button
                v-for="p in onCounter" :key="p.id" type="button" :aria-pressed="p.id === picked.id"
                class="min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-medium transition-colors"
                :class="p.id === picked.id ? 'border-white bg-white text-ink' : 'border-white/40 hover:border-white'"
                @click="pick(p.id)"
              >{{ p.name }}</button>
            </div>

            <div class="mt-5 flex flex-wrap gap-2" role="group" aria-label="Size">
              <button
                v-for="v in picked.sizes" :key="v.id" type="button" :aria-pressed="v.id === size.id"
                class="min-h-[56px] min-w-[5rem] rounded-btn border px-3 text-left transition-colors"
                :class="v.id === size.id ? 'border-white bg-white text-ink' : 'border-white/40 hover:border-white'"
                @click="sizeId = v.id"
              >
                <span class="block font-display text-lg leading-none">{{ v.sizeMl }} ml</span>
                <span class="mt-1 block text-xs opacity-75">{{ formatMoney(v.price) }}</span>
              </button>
            </div>

            <div class="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              <button
                type="button"
                class="min-h-[56px] rounded-btn bg-ink px-7 font-semibold text-white hover:bg-black"
                @click="addToBag(picked, size)"
              >Add {{ size.sizeMl }} ml to bag · {{ formatMoney(size.price) }}</button>
              <NuxtLink :to="`/perfumes/${picked.slug}`" class="text-sm underline underline-offset-4">About {{ picked.name }}</NuxtLink>
            </div>
          </div>
        </div>

        <div class="order-first flex h-52 items-end justify-center lg:order-none lg:h-auto">
          <img v-if="realPhoto(picked)" :src="realPhoto(picked)" :alt="`${picked.brand} ${picked.name}`" class="h-full w-full rounded-card object-cover">
          <DecantVial
            v-else class="h-full max-h-[560px] w-auto"
            :brand="picked.brand" :name="picked.name" :ml="size.sizeMl" :fill="fill"
            :liquid="families[picked.family as Family].liquid"
          />
        </div>
      </div>
    </section>

    <section id="prices" class="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-20">
      <div class="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <h2 class="font-display text-4xl leading-none sm:text-6xl">The price list</h2>
        <div class="flex flex-wrap gap-2" role="group" aria-label="Scent family">
          <button
            type="button" :aria-pressed="!familyFilter"
            class="min-h-[40px] rounded-full border px-4 text-sm"
            :class="!familyFilter ? 'border-ink bg-ink text-white' : 'border-line-strong hover:border-ink'"
            @click="familyFilter = ''"
          >All</button>
          <button
            v-for="(f, key) in families" :key="key" type="button" :aria-pressed="familyFilter === key"
            class="flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-sm"
            :class="familyFilter === key ? 'border-ink bg-ink text-white' : 'border-line-strong hover:border-ink'"
            @click="familyFilter = key"
          ><span class="size-2.5 rounded-full" :style="{ backgroundColor: f.field }" />{{ f.label }}</button>
        </div>
      </div>

      <div class="mt-8 border-t-2 border-ink">
        <div v-for="p in listed" :key="p.id" class="flex flex-col gap-3 border-b border-line py-4 lg:flex-row lg:items-center">
          <NuxtLink :to="`/perfumes/${p.slug}`" class="group flex min-w-0 grow items-center gap-4">
            <PerfumeArt class="h-16 w-11 shrink-0 rounded-card" compact :name="p.name" :brand="p.brand" :family="p.family" :photo="realPhoto(p)" />
            <span class="min-w-0">
              <span class="block font-display text-xl leading-tight group-hover:underline underline-offset-4">{{ p.name }}</span>
              <span class="block text-sm text-mute">{{ p.brand }} · {{ families[p.family as Family].label }}</span>
            </span>
          </NuxtLink>
          <div class="flex flex-wrap gap-2 lg:flex-nowrap">
            <template v-for="ml in columns" :key="ml">
              <button
                v-if="variantOf(p, ml)" type="button"
                :aria-label="`Add ${ml} ml ${p.name}, ${formatMoney(variantOf(p, ml).price)}`"
                class="relative min-h-[52px] w-[4.75rem] rounded-btn border text-center transition-colors lg:w-24"
                :class="inBag(p, variantOf(p, ml)) ? 'border-ink bg-ink text-white' : 'border-line-strong hover:border-ink'"
                @click="addToBag(p, variantOf(p, ml))"
              >
                <span class="block text-xs opacity-70">{{ ml }} ml<template v-if="inBag(p, variantOf(p, ml))"> × {{ inBag(p, variantOf(p, ml)) }}</template></span>
                <span class="block text-sm font-semibold">{{ formatMoney(variantOf(p, ml).price) }}</span>
              </button>
              <span v-else class="hidden w-24 lg:block" aria-hidden="true" />
            </template>
          </div>
        </div>
        <p v-if="!listed.length" class="py-10 text-center text-mute">Nothing in this family yet.</p>
      </div>
    </section>

    <section class="bg-surface">
      <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <p class="font-display text-3xl leading-tight text-balance sm:text-5xl">Choose your sizes. We call to confirm your address. You pay the courier in cash, 2–4 days later.</p>
        <p class="mt-5 text-mute-strong">No account and no advance payment.</p>
      </div>
    </section>

    <section v-if="collectionsData?.items?.length" class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <h2 class="sr-only">Collections</h2>
      <NuxtLink
        v-for="c in collectionsData.items" :key="c.slug" :to="`/collections/${c.slug}`"
        class="group flex items-center justify-between gap-4 border-b border-line py-6 first-of-type:border-t"
      >
        <span>
          <span class="block font-display text-3xl sm:text-4xl">{{ c.name }}</span>
          <span class="mt-1 block text-sm text-mute">{{ c.description }}</span>
        </span>
        <Icon name="lucide:arrow-right" class="size-6 shrink-0 transition-transform group-hover:translate-x-1" />
      </NuxtLink>
    </section>

    <ClientOnly><QuickTray label="Checkout" @confirm="navigateTo('/checkout')" /></ClientOnly>
  </div>
</template>
