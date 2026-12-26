<script setup lang="ts">
definePageMeta({ layout: 'minimal' })

const cart = useCartStore()
const router = useRouter()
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
  <div class="wrap max-w-[72rem] py-8 sm:py-14">
    <h1 class="font-display text-3xl leading-tight sm:text-5xl">Checkout</h1>
    <p class="mb-10 mt-3 text-mute sm:text-lg">You pay in cash when your decants arrive. We call to confirm first.</p>

    <div v-if="validating" class="py-20 text-center text-mute">
      <Icon name="lucide:loader-2" class="size-6 animate-spin mx-auto mb-3" />
      Checking your bag…
    </div>

    <template v-else>
      <div class="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
      <OrderSummary class="lg:sticky lg:top-6 lg:order-last" :district="form.district" />

      <form class="space-y-6" @submit.prevent="placeOrder">
        <!-- Honeypot: invisible to real users, a filled value flags a bot -->
        <input v-model="website" type="text" name="website" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true">

        <OrderFormFields v-model="form" />

        <p v-if="submitError" class="text-sm text-danger">{{ submitError }}</p>

        <AppButton type="submit" size="lg" block :loading="submitting" :disabled="!canSubmit">
          Place order, pay on delivery
        </AppButton>
      </form>
      </div>
    </template>
  </div>
</template>
