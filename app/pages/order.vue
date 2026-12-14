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

const { data, pending } = await useFetch('/api/products/quick-list')
const search = ref('')
const activeBrand = ref('')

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
  title: `Quick Order — ${config.storeName}`,
  description: 'Order perfume decants in one tap. Pick your size, add your address, done.',
})
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 pb-32 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10 lg:pb-16">
    <div class="min-w-0">
    <div class="border-b border-line py-7 sm:py-10">
      <h1 class="font-display text-4xl leading-none sm:text-5xl">Quick order</h1>
      <p class="mt-3 text-sm text-mute">Tap a size to add it. Cash on Delivery, we call to confirm, 2–4 days delivery.</p>
    </div>

    <!-- Search + brand filter -->
    <div class="sticky top-16 z-20 bg-bg py-3 border-b border-line">
      <div class="relative mb-2">
        <Icon name="lucide:search" class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-mute" />
        <input
          v-model="search" type="search" placeholder="Search perfume or brand…"
          class="w-full bg-white border border-line rounded-btn pl-10 pr-4 py-2.5 text-sm text-paper placeholder:text-mute/60 outline-none focus:border-gold min-h-[44px]"
        >
      </div>
      <div class="flex gap-1.5 overflow-x-auto hide-scrollbar pb-1">
        <button
          class="shrink-0 rounded-full border bg-white px-3.5 py-2 text-sm" :class="!activeBrand ? 'border-gold text-gold' : 'border-line text-mute'"
          @click="activeBrand = ''"
        >All Brands</button>
        <button
          v-for="b in brands" :key="b" class="shrink-0 rounded-full border bg-white px-3.5 py-2 text-sm"
          :class="activeBrand === b ? 'border-gold text-gold' : 'border-line text-mute'"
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
        <QuickRow :product="p" />
      </div>
      <p v-if="filtered.length === 0" class="text-center text-mute py-12 text-sm">No perfumes match "{{ search }}".</p>
    </div>

    <!-- Order form -->
    <div id="quick-order-form" class="mt-10 pt-8 border-t border-line scroll-mt-20">
      <h2 class="font-display text-xl text-paper mb-1">Your Details</h2>
      <p class="text-xs text-mute mb-5">No account needed. We'll call to confirm before shipping.</p>

      <form class="space-y-6" @submit.prevent="placeOrder">
        <input v-model="website" type="text" name="website" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true">
        <OrderFormFields v-model="form" />
        <OrderSummary class="lg:hidden" :district="form.district" editable />
        <p v-if="submitError" class="text-sm text-danger">{{ submitError }}</p>
        <AppButton type="submit" size="lg" block :loading="submitting" :disabled="!canSubmit">
          Confirm Order · Cash on Delivery
        </AppButton>
      </form>
    </div>

    </div>

    <aside class="hidden lg:block">
      <!-- Scrolls on its own when the order is longer than the screen. -->
      <div class="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto py-7">
        <OrderSummary :district="form.district" editable>
          <AppButton block size="lg" @click="scrollToForm">Enter delivery details</AppButton>
        </OrderSummary>
      </div>
    </aside>

    <ClientOnly><QuickTray class="lg:!hidden" @confirm="scrollToForm" /></ClientOnly>
  </div>
</template>
