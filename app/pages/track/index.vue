<script setup lang="ts">
const input = ref('')
const router = useRouter()

function go() {
  const id = input.value.trim().toUpperCase()
  if (!id) return
  router.push(`/track/${id}`)
}

useSeoMeta({ title: 'Track Your Order', description: 'Enter your tracking ID to see your order status.' })
</script>

<template>
  <div class="max-w-md mx-auto px-4 py-16 sm:py-24 text-center">
    <Icon name="lucide:package-search" class="size-10 text-gold mx-auto mb-4" />
    <h1 class="font-display text-3xl text-paper mb-2">Track Your Order</h1>
    <p class="text-sm text-mute mb-8">Enter the tracking ID from your order confirmation page.</p>

    <form class="flex gap-2" @submit.prevent="go">
      <input
        v-model="input" type="text" placeholder="e.g. 4F7K2M9Q" autocapitalize="characters"
        class="grow bg-white border border-line rounded-btn px-4 py-3 text-paper text-center tracking-wider uppercase outline-none focus:border-gold min-h-[44px]"
      >
      <AppButton type="submit" size="lg">Track</AppButton>
    </form>
  </div>
</template>
