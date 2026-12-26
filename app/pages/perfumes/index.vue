<script setup lang="ts">
const route = useRoute()
const router = useRouter()

// The address holds every filter, so a filtered view can be linked to and the header menu works from here.
const value = (key: string) => String(route.query[key] ?? '')
function setFilter(key: string, v: string) {
  const { page: _page, ...rest } = route.query
  router.replace({ query: { ...rest, [key]: v || undefined } })
}
const filter = (key: string) => computed({ get: () => value(key), set: (v: string) => setFilter(key, v) })
const sort = filter('sort')
const gender = filter('gender')
const collection = filter('collection')
const page = computed(() => Math.max(1, Number(route.query.page) || 1))

const search = ref(value('search'))
let typing: ReturnType<typeof setTimeout> | undefined
watch(search, (v) => {
  clearTimeout(typing)
  typing = setTimeout(() => { if (v.trim() !== value('search')) setFilter('search', v.trim()) }, 250)
})
watch(() => value('search'), (v) => { if (v !== search.value.trim()) search.value = v })
onUnmounted(() => clearTimeout(typing))

const query = computed(() => ({
  search: value('search') || undefined,
  sort: sort.value || undefined,
  gender: gender.value || undefined,
  collection: collection.value || undefined,
  page: page.value,
  pageSize: 24,
}))
const [productsRequest, collectionsRequest] = await Promise.all([
  useFetch('/api/products', { query }),
  useFetch('/api/collections'),
])
const { data, pending, error } = productsRequest
const { data: collections } = collectionsRequest
useShopDown(productsRequest, collectionsRequest)

const genders = [{ v: '', l: 'All' }, { v: 'men', l: 'Men' }, { v: 'women', l: 'Women' }, { v: 'unisex', l: 'Unisex' }]
const sorts = [
  { v: '', l: 'Featured' }, { v: 'newest', l: 'Newest' },
  { v: 'priceAsc', l: 'Price: low to high' }, { v: 'priceDesc', l: 'Price: high to low' },
]
const title = computed(() => {
  const g = genders.find((x) => x.v && x.v === gender.value)
  return g ? `${g.l === 'Unisex' ? 'Unisex' : `${g.l}’s`} perfumes` : 'All perfumes'
})
const collectionOptions = computed(() => [...(collections.value?.items ?? [])])
const pill = 'press min-h-[46px] shrink-0 rounded-full px-5 font-medium'
const pillTone = (on: boolean) => (on ? 'bg-ink text-white' : 'bg-surface hover:bg-surface-raised')

function clearAll() {
  search.value = ''
  router.replace({ query: {} })
}

useSeoMeta({ title: () => title.value, description: 'Browse our full range of authentic perfume decants.' })
</script>

<template>
  <div class="px-3 pb-16 pt-10 sm:pt-16">
    <div class="flex flex-col gap-6 px-1 sm:px-5 lg:flex-row lg:items-end lg:justify-between">
      <h1 class="font-display text-4xl leading-none sm:text-7xl">
        {{ title }}<sup v-if="data" class="ml-2 align-super text-base font-medium tracking-normal text-mute sm:text-xl">{{ data.total }}</sup>
      </h1>
      <label class="relative w-full lg:w-[22rem]">
        <span class="sr-only">Search perfumes or brands</span>
        <Icon name="lucide:search" class="absolute left-5 top-1/2 size-5 -translate-y-1/2 text-mute" />
        <input
          v-model="search" type="search" placeholder="Search perfumes or brands"
          class="min-h-[54px] w-full rounded-full border border-transparent bg-surface pl-13 pr-5 outline-none placeholder:text-mute"
        >
      </label>
    </div>

    <div class="mb-6 mt-8 flex gap-1.5 overflow-x-auto px-1 hide-scrollbar sm:mb-8 sm:px-5 lg:flex-wrap" aria-label="Filters">
      <button v-for="g in genders" :key="g.v" type="button" :aria-pressed="gender === g.v" :class="[pill, pillTone(gender === g.v)]" @click="gender = g.v">{{ g.l }}</button>
      <span class="mx-2 w-px shrink-0 self-stretch bg-line" />
      <button
        v-for="c in collectionOptions" :key="c.slug" type="button" :aria-pressed="collection === c.slug" :class="[pill, pillTone(collection === c.slug)]"
        @click="collection = collection === c.slug ? '' : c.slug"
      >{{ c.name }}</button>
      <label class="relative shrink-0 lg:ml-auto">
        <span class="sr-only">Sort by</span>
        <select v-model="sort" class="min-h-[46px] appearance-none rounded-full border border-transparent bg-surface pl-5 pr-11 font-medium outline-none hover:bg-surface-raised">
          <option v-for="o in sorts" :key="o.v" :value="o.v">{{ o.l }}</option>
        </select>
        <Icon name="lucide:chevron-down" class="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2" />
      </label>
    </div>
    <p class="sr-only" aria-live="polite">{{ data?.total ?? 0 }} perfumes shown</p>

    <div v-if="error" class="py-20 text-center">
      <p class="text-lg font-medium">The perfumes could not be loaded</p>
      <p class="mt-1 text-mute">Please reload the page in a moment.</p>
    </div>
    <div v-else-if="data?.items?.length" class="grid grid-cols-2 gap-2 transition-opacity sm:gap-3 md:grid-cols-3 xl:grid-cols-4" :class="pending ? 'opacity-50' : ''">
      <ProductCard v-for="(p, i) in data.items" :key="p.id" v-reveal="i % 4" :product="p" />
    </div>
    <div v-else-if="!pending" class="panel bg-surface px-6 py-24 text-center">
      <p class="font-display text-2xl">No perfumes match</p>
      <p class="mt-2 text-mute">Try another name, or clear the filters to see everything.</p>
      <AppButton class="mt-6" @click="clearAll">Show all perfumes</AppButton>
    </div>

    <nav v-if="data && data.total > data.pageSize" class="mt-10 flex justify-center gap-1.5" aria-label="Pages">
      <NuxtLink
        v-for="n in Math.ceil(data.total / data.pageSize)" :key="n"
        :to="{ query: { ...route.query, page: n > 1 ? n : undefined } }"
        class="press flex size-12 items-center justify-center rounded-full font-medium" :class="page === n ? 'bg-ink text-white' : 'bg-surface hover:bg-surface-raised'"
        :aria-current="page === n ? 'page' : undefined"
      >{{ n }}</NuxtLink>
    </nav>
  </div>
</template>
