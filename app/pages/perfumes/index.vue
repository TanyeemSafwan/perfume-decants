<script setup lang="ts">
const route = useRoute()
const router = useRouter()

const search = ref((route.query.search as string) || '')
const sort = ref((route.query.sort as string) || 'featured')
const gender = ref((route.query.gender as string) || '')
const collection = ref((route.query.collection as string) || '')
const page = ref(1)
const filtersOpen = ref(false)

const query = computed(() => ({
  search: search.value || undefined,
  sort: sort.value === 'featured' ? undefined : sort.value,
  gender: gender.value || undefined,
  collection: collection.value || undefined,
  page: page.value,
  pageSize: 24,
}))

const { data, pending, refresh } = await useFetch('/api/products', { query })

watch([search, sort, gender, collection], () => { page.value = 1 })

useSeoMeta({ title: 'All Perfumes', description: 'Browse our full range of authentic perfume decants.' })
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
    <h1 class="font-display text-4xl leading-none sm:text-6xl mb-8">All perfumes</h1>

    <!-- Search + filter trigger -->
    <div class="flex gap-3 mb-6">
      <div class="relative grow">
        <Icon name="lucide:search" class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-mute" />
        <input
          v-model="search" type="search" placeholder="Search perfumes or brands…"
          class="w-full bg-white border border-line rounded-btn pl-10 pr-4 py-3 text-paper placeholder:text-mute/60 outline-none focus:border-gold min-h-[44px]"
        >
      </div>
      <button class="sm:hidden border border-line-strong px-4 min-h-[44px] text-paper" @click="filtersOpen = true">
        <Icon name="lucide:sliders-horizontal" class="size-5" />
      </button>
      <select v-model="sort" class="hidden sm:block bg-white border border-line rounded-btn px-4 text-sm text-paper min-h-[44px] outline-none focus:border-gold">
        <option value="featured">Featured</option>
        <option value="newest">Newest</option>
        <option value="priceAsc">Price: Low to High</option>
        <option value="priceDesc">Price: High to Low</option>
      </select>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
      <template v-if="pending">
        <AppSkeleton v-for="i in 8" :key="i" class="aspect-[4/5]" />
      </template>
      <ProductCard v-for="p in data?.items" :key="p.id" :product="p" />
    </div>

    <p v-if="!pending && data?.items?.length === 0" class="text-center text-mute py-20">
      No perfumes match your search.
    </p>

    <div v-if="data && data.total > data.pageSize" class="flex justify-center gap-2 mt-10">
      <AppButton
        v-for="n in Math.ceil(data.total / data.pageSize)" :key="n"
        size="sm" :variant="page === n ? 'primary' : 'secondary'"
        @click="page = n"
      >{{ n }}</AppButton>
    </div>

    <!-- Mobile filter sheet -->
    <AppSheet v-model="filtersOpen" title="Filters">
      <div class="p-4 space-y-5">
        <div>
          <p class="text-xs text-mute-strong mb-2">Sort</p>
          <select v-model="sort" class="w-full bg-bg border border-line px-4 py-3 text-paper outline-none">
            <option value="featured">Featured</option>
            <option value="newest">Newest</option>
            <option value="priceAsc">Price: Low to High</option>
            <option value="priceDesc">Price: High to Low</option>
          </select>
        </div>
        <div>
          <p class="text-xs text-mute-strong mb-2">Gender</p>
          <div class="flex gap-2">
            <button
              v-for="g in [{v:'',l:'All'},{v:'men',l:'Men'},{v:'women',l:'Women'},{v:'unisex',l:'Unisex'}]" :key="g.v"
              class="border px-3 py-2 text-xs" :class="gender === g.v ? 'border-gold text-gold' : 'border-line text-mute'"
              @click="gender = g.v"
            >{{ g.l }}</button>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="p-4">
          <AppButton block @click="filtersOpen = false">Show Results</AppButton>
        </div>
      </template>
    </AppSheet>
  </div>
</template>
