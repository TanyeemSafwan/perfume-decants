<script setup lang="ts">
definePageMeta({ layout: 'minimal' })

const cart = useCartStore()
const router = useRouter()
const { formatMoney } = useMoney()
const { submit, submitting, submitError } = useOrderSubmit()

if (cart.isEmpty) {
  await navigateTo('/cart')
}

const validating = ref(true)
onMounted(async () => {
  await cart.validate()
  validating.value = false
  if (cart.isEmpty) router.push('/cart')
})

const form = ref({
  name: '', phone: '', email: '',
  division: '', district: '', area: '', address: '', landmark: '', note: '',
})
const website = ref('') // honeypot — never shown, real users never fill it

const canSubmit = computed(() =>
  form.value.name && isValidBdPhone(form.value.phone) && form.value.division &&
  form.value.district && form.value.area && form.value.address.length >= 5,
)

async function placeOrder() {
  if (!canSubmit.value) return
  const result = await submit({ ...form.value, channel: 'cart', website: website.value })
  await router.push(`/receipt/${result.trackingId}`)
}
</script>

<template>
  <div class="max-w-2xl mx-auto px-4 py-8 sm:py-12">
    <h1 class="font-display text-3xl text-paper mb-2">Checkout</h1>
    <p class="text-sm text-mute mb-8">Cash on Delivery — pay when your decants arrive.</p>

    <div v-if="validating" class="py-20 text-center text-mute">
      <Icon name="lucide:loader-2" class="size-6 animate-spin mx-auto mb-3" />
      Checking your bag…
    </div>

    <template v-else>
      <!-- Order summary -->
      <div class="border border-line mb-8">
        <ul class="divide-y divide-line">
          <li v-for="line in cart.lines" :key="line.productId + line.variantId" class="flex items-center gap-3 p-3">
            <PerfumeArt class="h-16 w-11 shrink-0 rounded-card" compact :name="line.name" :brand="line.brand" :family="line.family" :photo="realPhoto({ image: { url: line.imageUrl } })" />
            <div class="grow min-w-0 text-sm">
              <p class="text-paper truncate">{{ line.name }} <span class="text-mute">× {{ line.qty }}</span></p>
              <p class="text-xs text-mute">{{ line.sizeMl }}ml</p>
            </div>
            <PriceTag :poisha="line.unitPrice * line.qty" size="sm" />
          </li>
        </ul>
        <div class="flex items-center justify-between p-3 bg-surface">
          <span class="text-sm text-mute">Subtotal</span>
          <span class="text-paper">{{ formatMoney(cart.subtotal) }}</span>
        </div>
      </div>

      <form class="space-y-6" @submit.prevent="placeOrder">
        <!-- Honeypot: invisible to real users, a filled value flags a bot -->
        <input v-model="website" type="text" name="website" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true">

        <OrderFormFields v-model="form" />

        <p v-if="submitError" class="text-sm text-danger">{{ submitError }}</p>

        <AppButton type="submit" size="lg" block :loading="submitting" :disabled="!canSubmit">
          Place Order · Cash on Delivery
        </AppButton>
        <p class="text-xs text-mute text-center">Shipping fee is added based on your district and shown on the receipt.</p>
      </form>
    </template>
  </div>
</template>
