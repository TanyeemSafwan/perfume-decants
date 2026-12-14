<script setup lang="ts">
const cart = useCartStore()
const { formatMoney } = useMoney()
</script>

<template>
  <div class="max-w-2xl mx-auto px-4 py-8 sm:py-12">
    <h1 class="font-display text-3xl text-paper mb-8">Your bag</h1>

    <div v-if="cart.isEmpty" class="text-center py-20">
      <Icon name="lucide:shopping-bag" class="size-12 mx-auto mb-4 text-mute opacity-40" />
      <p class="text-mute mb-6">Your bag is empty.</p>
      <AppButton @click="$router.push('/perfumes')">Browse Perfumes</AppButton>
    </div>

    <div v-else>
      <ul class="divide-y divide-line border-y border-line mb-6">
        <li v-for="line in cart.lines" :key="line.productId + line.variantId" class="flex gap-4 py-5">
          <PerfumeArt class="h-24 w-16 shrink-0 rounded-card" compact :name="line.name" :brand="line.brand" :family="line.family" :photo="realPhoto({ image: { url: line.imageUrl } })" />
          <div class="grow min-w-0">
            <p class="text-paper">{{ line.name }}</p>
            <p class="text-xs text-mute mb-3">{{ line.brand }} · {{ line.sizeMl }}ml</p>
            <div class="flex items-center justify-between">
              <QuantityStepper
                :model-value="line.qty"
                @update:model-value="(v) => cart.setQty(line.productId, line.variantId, v)"
              />
              <PriceTag :poisha="line.unitPrice * line.qty" />
            </div>
          </div>
          <button aria-label="Remove item" class="text-mute hover:text-danger shrink-0" @click="cart.remove(line.productId, line.variantId)">
            <Icon name="lucide:x" class="size-5" />
          </button>
        </li>
      </ul>

      <div class="flex items-center justify-between mb-6">
        <span class="text-mute">Subtotal</span>
        <span class="text-paper text-lg font-medium">{{ formatMoney(cart.subtotal) }}</span>
      </div>
      <p class="text-xs text-mute mb-6">Shipping fee is calculated at checkout based on your district.</p>
      <AppButton size="lg" block @click="$router.push('/checkout')">Proceed to Checkout</AppButton>
    </div>
  </div>
</template>
