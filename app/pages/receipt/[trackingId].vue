<script setup lang="ts">
definePageMeta({ layout: 'minimal' })

const route = useRoute()
const config = useRuntimeConfig().public
const trackingId = route.params.trackingId as string

const copied = ref(false)
function copyId() {
  navigator.clipboard?.writeText(trackingId)
  copied.value = true
  setTimeout(() => { copied.value = false }, 1500)
}
</script>

<template>
  <div class="max-w-md mx-auto px-4 py-12 sm:py-20 text-center">
    <div class="size-16 rounded-full bg-gold/10 border border-gold/40 flex items-center justify-center mx-auto mb-6">
      <Icon name="lucide:check" class="size-8 text-gold" />
    </div>
    <h1 class="font-display text-3xl text-paper mb-2">Order Confirmed</h1>
    <p class="text-sm text-mute mb-8">
      We'll call you on your phone number shortly to confirm before we start decanting.
    </p>

    <div class="border border-line p-6 mb-6">
      <p class="text-xs text-mute-strong mb-2">Your Tracking ID</p>
      <p class="font-display text-4xl text-gold mb-3">{{ trackingId }}</p>
      <button class="text-xs text-mute hover:text-gold flex items-center gap-1.5 mx-auto" @click="copyId">
        <Icon :name="copied ? 'lucide:check' : 'lucide:copy'" class="size-3.5" />
        {{ copied ? 'Copied' : 'Copy tracking ID' }}
      </button>
    </div>

    <p class="text-xs text-mute mb-6">
      📸 Screenshot this page — you'll need the tracking ID to check your order status.
    </p>

    <div class="flex flex-col gap-3">
      <AppButton @click="$router.push(`/track/${trackingId}`)">Track This Order</AppButton>
      <a v-if="config.messengerUrl" :href="config.messengerUrl" target="_blank" rel="noopener">
        <AppButton variant="secondary" block>
          <Icon name="lucide:message-circle" class="size-4" /> Message Us on Messenger
        </AppButton>
      </a>
      <NuxtLink to="/perfumes" class="text-xs text-mute hover:text-gold mt-2">Continue Shopping →</NuxtLink>
    </div>
  </div>
</template>
