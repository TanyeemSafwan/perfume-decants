<script setup lang="ts">
/**
 * The ad landing page. Deliberately a single page: browse, pick sizes, order,
 * with no step navigation — because a multi-page funnel loses buyers inside
 * the slow Facebook/Instagram in-app browser this traffic mostly arrives
 * through. Full site nav stays in the default layout above this page, so a
 * visitor can still tap Home/Perfumes/Track and keep their selections (same
 * cart store either way).
 *
 * Deep links: /order?p=aventus preselects+scrolls to that product;
 * /order?p=aventus&size=3 also preselects the size.
 */
const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig().public
const cart = useCartStore()
const addToBag = useAddToBag()
const { submit, submitting, submitError } = useOrderSubmit()

const listRequest = await useFetch('/api/products/quick-list')
const { data, pending } = listRequest
const down = useShopDown(listRequest)
const search = ref('')
const activeBrand = ref('')

const infoOpen = ref(false)
const infoProduct = ref<any>()
async function showInfo(product: any) {
  infoProduct.value = product
  // The panel must exist before it opens, or it misses the change that turns on Escape.
  await nextTick()
  infoOpen.value = true
}

const brands = computed(() => [...new Set((data.value?.items || []).map((p: any) => p.brand))].sort())

const filtered = computed(() => {
  let items = data.value?.items || []
  if (activeBrand.value) items = items.filter((p: any) => p.brand === activeBrand.value)
  if (search.value.trim()) {
    const q = search.value.toLowerCase()
    items = items.filter((p: any) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q))
  }
  return items
})

const formOpen = ref(false)
const form = ref({
  name: '', phone: '', email: '',
  division: '', district: '', area: '', address: '', landmark: '', note: '',
})
const website = ref('')

const canSubmit = computed(() =>
  !cart.isEmpty && form.value.name && isValidBdPhone(form.value.phone) && form.value.division &&
  form.value.district && form.value.area && form.value.address.length >= 5,
)

async function placeOrder() {
  if (!canSubmit.value) return
  const result = await submit({ ...form.value, channel: 'quick', website: website.value })
  await router.push(`/receipt/${result.trackingId}`)
}

function scrollToForm() {
  formOpen.value = true
  nextTick(() => {
    document.getElementById('quick-order-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

// Deep-link preselection: ?p=slug&size=3
onMounted(() => {
  const targetSlug = route.query.p as string | undefined
  if (!targetSlug) return
  watch(data, (d) => {
    const product = d?.items.find((p: any) => p.slug === targetSlug)
    if (!product) return
    const sizeParam = route.query.size ? Number(route.query.size) : null
    const variant = sizeParam
      ? product.variants.find((v: any) => v.sizeMl === sizeParam)
      : product.variants[0]
    if (variant) {
      addToBag(product, variant)
    }
    nextTick(() => {
      document.getElementById(`product-${product.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }, { immediate: true })
})

useSeoMeta({
  title: `Quick order: ${config.storeName}`,
  description: 'Order perfume decants in one tap. Pick your size, add your address, done.',
})
</script>

<template>
  <div class="wrap pb-32 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16 lg:pb-24">
    <div class="min-w-0">
    <div class="pb-6 pt-8 sm:pt-12">
      <h1 class="font-display text-4xl leading-none sm:text-7xl">Quick order</h1>
      <p class="mt-5 max-w-lg text-mute sm:text-lg">Tap a size to add it, then fill in your address below. We call to confirm and you pay when it arrives.</p>
    </div>

    <!-- Search and brands. The bar sticks only while the perfume list is on screen. -->
    <div>
    <div class="sticky top-[88px] z-20 mb-3 rounded-card bg-white/95 p-2 shadow-[0_6px_28px_-10px_#22130a40] ring-1 ring-ink/5 backdrop-blur">
      <div class="relative mb-2">
        <Icon name="lucide:search" class="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-mute" />
        <input
          v-model="search" type="search" placeholder="Search perfumes or brands"
          class="min-h-[50px] w-full rounded-[18px] border border-transparent bg-surface py-2.5 pl-12 pr-4 outline-none placeholder:text-mute"
        >
      </div>
      <div class="flex gap-1.5 overflow-x-auto rounded-full hide-scrollbar">
        <button
          class="press min-h-[40px] shrink-0 rounded-full px-4 text-sm font-medium" :class="!activeBrand ? 'bg-ink text-white' : 'bg-surface hover:bg-surface-raised'"
          @click="activeBrand = ''"
        >All brands</button>
        <button
          v-for="b in brands" :key="b" class="press min-h-[40px] shrink-0 rounded-full px-4 text-sm font-medium"
          :class="activeBrand === b ? 'bg-ink text-white' : 'bg-surface hover:bg-surface-raised'"
          @click="activeBrand = b"
        >{{ b }}</button>
      </div>
    </div>

    <!-- Picker -->
    <div v-if="pending" class="py-10 space-y-3">
      <AppSkeleton v-for="i in 6" :key="i" class="h-20" />
    </div>
    <div v-else>
      <div v-for="p in filtered" :id="`product-${p.id}`" :key="p.id">
        <QuickRow :product="p" @info="showInfo(p)" />
      </div>
      <p v-if="down" class="py-12 text-center">The perfumes could not be loaded. Please reload the page in a moment.</p>
      <p v-else-if="filtered.length === 0" class="text-center text-mute py-12 text-sm">No perfumes match "{{ search }}".</p>
    </div>

    </div>

    <!-- Order form -->
    <div id="quick-order-form" class="scroll-mt-12 pt-14">
      <h2 class="mb-2 font-display text-3xl leading-tight sm:text-5xl">Where should we deliver?</h2>
      <p class="mb-7 text-mute">No account needed.</p>

      <form class="space-y-6" @submit.prevent="placeOrder">
        <input v-model="website" type="text" name="website" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true">
        <OrderFormFields v-model="form" />
        <OrderSummary class="lg:hidden" :district="form.district" editable />
        <p v-if="submitError" class="text-sm text-danger">{{ submitError }}</p>
        <AppButton type="submit" size="lg" block :loading="submitting" :disabled="!canSubmit">
          Confirm order, pay on delivery
        </AppButton>
      </form>
    </div>

    </div>

    <aside class="hidden lg:block">
      <!-- Scrolls on its own when the order is longer than the screen. -->
      <div class="sticky top-[88px] max-h-[calc(100vh-6.5rem)] overflow-y-auto pb-4 pt-0 lg:mt-12">
        <OrderSummary :district="form.district" editable>
          <AppButton block size="lg" @click="scrollToForm">Enter delivery details</AppButton>
        </OrderSummary>
      </div>
    </aside>

    <QuickInfo v-if="infoProduct" v-model="infoOpen" :product="infoProduct" />
    <ClientOnly><QuickTray class="lg:!hidden" @confirm="scrollToForm" /></ClientOnly>
  </div>
</template>
