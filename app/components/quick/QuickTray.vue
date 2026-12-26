<script setup lang="ts">
const cart = useCartStore()
const { formatMoney } = useMoney()
const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <!--
    v-show, not v-if: this component's root toggling between a real node and
    a comment placeholder is exactly the shape Vue's hydration check trips on
    when the root sits inside a Suspense-wrapped async page (every page here
    is one, via top-level await). v-show keeps the same node type on both
    passes and only patches a style, which hydrates silently.
  -->
  <div
    v-show="!cart.isEmpty"
    class="fixed inset-x-3 bottom-3 z-30 flex h-[68px] items-center gap-3 rounded-full bg-white p-1.5 pl-6 shadow-[0_10px_34px_-8px_#22130a80] ring-1 ring-ink/5"
  >
    <div class="grow min-w-0">
      <p class="text-sm text-mute">{{ cart.itemCount }} item{{ cart.itemCount > 1 ? 's' : '' }} selected</p>
      <p class="text-lg font-semibold leading-tight">{{ formatMoney(cart.subtotal) }}</p>
    </div>
    <AppButton size="lg" @click="emit('confirm')">
      Confirm order
    </AppButton>
  </div>
</template>
