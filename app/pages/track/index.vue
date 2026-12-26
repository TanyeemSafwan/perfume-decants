<script setup lang="ts">
const input = ref('')
const router = useRouter()

function go() {
  const id = input.value.trim().toUpperCase()
  if (!id) return
  router.push(`/track/${id}`)
}

useSeoMeta({ title: 'Track your order', description: 'Enter your tracking ID to see your order status.' })
</script>

<template>
  <div class="max-w-md mx-auto px-4 py-16 sm:py-24 text-center">
    <Icon name="lucide:package-search" class="size-10 text-ink mx-auto mb-4" />
    <h1 class="font-display text-3xl leading-tight sm:text-6xl mb-4">Track your order</h1>
    <p class="text-mute mb-8">Enter the tracking ID from your order confirmation page.</p>

    <form class="flex gap-2" @submit.prevent="go">
      <input
        v-model="input" type="text" placeholder="e.g. 4F7K2M9Q" autocapitalize="characters"
        class="grow bg-white min-w-0 rounded-full border border-transparent bg-surface px-5 py-3 text-center uppercase tracking-wider outline-none focus:border-ink min-h-[54px]"
      >
      <AppButton type="submit" size="lg">Track</AppButton>
    </form>
  </div>
</template>
