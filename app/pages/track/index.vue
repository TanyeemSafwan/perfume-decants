<script setup lang="ts">
const config = useRuntimeConfig().public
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
  <div class="px-3 pt-6 sm:pt-10">
    <div class="panel flex min-h-[52svh] flex-col items-center justify-center bg-surface text-center px-5 py-14 sm:px-14 sm:py-20">
      <h1 class="font-display text-4xl leading-none text-balance sm:text-7xl">Track your order</h1>
      <form class="mt-10 w-full max-w-2xl" @submit.prevent="go">
        <label for="tracking-id" class="font-medium">Tracking ID</label>
        <!-- One field with the button inside it -->
        <div class="track-field mt-3 flex items-center gap-2 rounded-full border-2 border-ink bg-white p-1.5">
          <input
            id="tracking-id" v-model="input" type="text" placeholder="4F7K2M9Q" autocapitalize="characters" autocomplete="off" spellcheck="false"
            aria-describedby="tracking-help" class="min-h-[52px] w-full min-w-0 grow rounded-full bg-transparent pl-5 text-lg font-medium uppercase tracking-wider outline-none placeholder:text-mute/70 sm:pl-6 sm:text-xl"
          >
          <AppButton type="submit" size="lg" class="shrink-0">Track</AppButton>
        </div>
        <p id="tracking-help" class="mt-4 text-mute-strong">It is on your order confirmation page. Lost it? <a :href="`tel:${config.storePhone}`" class="link font-medium">Call us</a><template v-if="config.messengerUrl"> or <a :href="config.messengerUrl" target="_blank" rel="noopener" class="link font-medium">send a message</a></template>.</p>
      </form>
    </div>
  </div>
</template>

<style scoped>
/* The ring goes round the whole field, not just the part you type in. */
.track-field:focus-within { box-shadow: 0 0 0 3px var(--color-juice); }
.track-field input:focus { box-shadow: none; }
</style>
