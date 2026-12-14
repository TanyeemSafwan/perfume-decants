<script setup lang="ts">
const cart = useCartStore()
</script>

<template>
  <div class="max-w-2xl mx-auto px-4 py-8 sm:py-12">
    <h1 class="font-display text-3xl text-paper mb-8">Your bag</h1>

    <div v-if="cart.isEmpty" class="text-center py-20">
      <Icon name="lucide:shopping-bag" class="size-12 mx-auto mb-4 text-mute opacity-40" />
      <p class="text-mute mb-6">Your bag is empty.</p>
      <AppButton @click="$router.push('/perfumes')">Browse Perfumes</AppButton>
    </div>

    <OrderSummary v-else editable>
      <AppButton size="lg" block @click="$router.push('/checkout')">Proceed to checkout</AppButton>
    </OrderSummary>
  </div>
</template>
