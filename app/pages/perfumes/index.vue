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

const searchBox = ref<HTMLInputElement>()
watch(() => route.hash, (h) => { if (h === '#search') searchBox.value?.focus() })
onMounted(() => { if (route.hash === '#search') searchBox.value?.focus() })

const query = computed(() => ({
  search: value('search') || undefined,
  sort: sort.value || undefined,
  gender: gender.value || undefined,
  collection: collection.value || undefined,
  page: page.value,
  pageSize: 24,
}))
const { data, pending, error } = await useFetch('/api/products', { query })
const { data: collections } = await useFetch('/api/collections')

const genders = [{ v: '', l: 'All' }, { v: 'men', l: 'Men' }, { v: 'women', l: 'Women' }, { v: 'unisex', l: 'Unisex' }]
const sorts = [
  { v: '', l: 'Featured' }, { v: 'newest', l: 'Newest' },
  { v: 'priceAsc', l: 'Price: low to high' }, { v: 'priceDesc', l: 'Price: high to low' },
]
const title = computed(() => {
  const g = genders.find((x) => x.v && x.v === gender.value)
  return g ? `${g.l === 'Unisex' ? 'Unisex' : `${g.l}’s`} perfumes` : 'All perfumes'
})
const collectionOptions = computed(() => [{ slug: '', name: 'All' }, ...(collections.value?.items ?? [])])
const activeFilters = computed(() => [gender.value, collection.value].filter(Boolean).length)
const filtersOpen = ref(false)

function clearAll() {
  search.value = ''
  router.replace({ query: {} })
}

useSeoMeta({ title: () => title.value, description: 'Browse our full range of authentic perfume decants.' })
</script>

<template>
  <div class="wrap py-8 sm:py-12">
    <div class="flex items-baseline justify-between gap-4">
      <h1 class="font-display text-3xl leading-tight sm:text-5xl">{{ title }}</h1>
      <p v-if="data" class="shrink-0 text-sm text-mute" aria-live="polite">{{ data.total }} {{ data.total === 1 ? 'perfume' : 'perfumes' }}</p>
    </div>

    <div class="mt-8 lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12">
      <aside class="hidden lg:block">
        <div class="sticky top-24 space-y-8">
          <FilterList v-model="gender" label="For" :options="genders.map((g) => ({ value: g.v, label: g.l }))" />
          <FilterList v-model="collection" label="Collection" :options="collectionOptions.map((c) => ({ value: c.slug, label: c.name }))" />
        </div>
      </aside>

      <div>
        <div id="search" class="mb-8 flex scroll-mt-24 gap-3">
          <label class="relative grow">
            <span class="sr-only">Search perfumes or brands</span>
            <Icon name="lucide:search" class="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-mute" />
            <input
              ref="searchBox" v-model="search" type="search" placeholder="Search perfumes or brands"
              class="min-h-[50px] w-full border border-line-strong bg-white py-3 pl-12 pr-4 outline-none placeholder:text-mute focus:border-ink"
            >
          </label>
          <button type="button" class="flex min-h-[50px] items-center gap-2 border border-line-strong px-4 font-medium lg:hidden" @click="filtersOpen = true">
            <Icon name="lucide:sliders-horizontal" class="size-5" />
            <span class="sr-only sm:not-sr-only">Filters</span>
            <span v-if="activeFilters" class="flex size-5 items-center justify-center rounded-full bg-juice text-xs font-semibold">{{ activeFilters }}</span>
          </button>
          <select v-model="sort" aria-label="Sort by" class="hidden min-h-[50px] border border-line-strong bg-white px-4 outline-none focus:border-ink lg:block">
            <option v-for="s in sorts" :key="s.v" :value="s.v">{{ s.l }}</option>
          </select>
        </div>

        <div v-if="error" class="py-20 text-center">
          <p class="text-lg font-medium">The perfumes could not be loaded</p>
          <p class="mt-1 text-mute">Check your connection, then reload the page.</p>
        </div>
        <div v-else-if="data?.items?.length" class="grid grid-cols-2 gap-x-4 gap-y-10 transition-opacity sm:gap-x-6 md:grid-cols-3" :class="pending ? 'opacity-50' : ''">
          <ProductCard v-for="p in data.items" :key="p.id" :product="p" />
        </div>
        <div v-else-if="!pending" class="py-20 text-center">
          <p class="text-lg font-medium">No perfumes match</p>
          <p class="mt-1 text-mute">Try another name, or clear the filters to see everything.</p>
          <AppButton class="mt-6" @click="clearAll">Show all perfumes</AppButton>
        </div>

        <nav v-if="data && data.total > data.pageSize" class="mt-14 flex justify-center gap-2" aria-label="Pages">
          <NuxtLink
            v-for="n in Math.ceil(data.total / data.pageSize)" :key="n"
            :to="{ query: { ...route.query, page: n > 1 ? n : undefined } }"
            class="flex size-11 items-center justify-center border font-medium" :class="page === n ? 'border-ink bg-ink text-white' : 'border-line-strong hover:border-ink'"
            :aria-current="page === n ? 'page' : undefined"
          >{{ n }}</NuxtLink>
        </nav>
      </div>
    </div>

    <AppSheet v-model="filtersOpen" title="Filters">
      <div class="space-y-7 p-5">
        <FilterList v-model="gender" label="For" :options="genders.map((g) => ({ value: g.v, label: g.l }))" />
        <FilterList v-model="collection" label="Collection" :options="collectionOptions.map((c) => ({ value: c.slug, label: c.name }))" />
        <FilterList v-model="sort" label="Sort by" :options="sorts.map((s) => ({ value: s.v, label: s.l }))" />
      </div>
      <template #footer>
        <div class="p-4">
          <AppButton block size="lg" @click="filtersOpen = false">Show {{ data?.total ?? 0 }} {{ data?.total === 1 ? 'perfume' : 'perfumes' }}</AppButton>
        </div>
      </template>
    </AppSheet>
  </div>
</template>
