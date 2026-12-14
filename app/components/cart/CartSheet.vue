<script setup lang="ts">
const cart = useCartStore()
const { isOpen, close } = useCartSheetState()
const { formatMoney } = useMoney()
</script>

<template>
  <AppSheet v-model="isOpen" title="Your Bag" side="right">
    <div v-if="cart.isEmpty" class="p-8 text-center text-mute">
      <Icon name="lucide:shopping-bag" class="size-10 mx-auto mb-3 opacity-40" />
      <p class="text-sm">Your bag is empty.</p>
      <AppButton class="mt-4" @click="close(); $router.push('/perfumes')">Browse Perfumes</AppButton>
    </div>
    <ul v-else class="divide-y divide-line">
      <li v-for="line in cart.lines" :key="line.productId + line.variantId" class="flex gap-3 p-4">
        <PerfumeArt class="h-20 w-14 shrink-0 rounded-card" compact :name="line.name" :brand="line.brand" :family="line.family" :photo="realPhoto({ image: { url: line.imageUrl } })" />
        <div class="grow min-w-0">
          <p class="text-sm text-paper truncate">{{ line.name }}</p>
          <p class="text-xs text-mute">{{ line.brand }} · {{ line.sizeMl }}ml</p>
          <div class="flex items-center justify-between mt-2">
            <QuantityStepper
              :model-value="line.qty"
              @update:model-value="(v) => cart.setQty(line.productId, line.variantId, v)"
            />
            <PriceTag :poisha="line.unitPrice * line.qty" size="sm" />
          </div>
        </div>
        <button aria-label="Remove item" class="text-mute hover:text-danger shrink-0" @click="cart.remove(line.productId, line.variantId)">
          <Icon name="lucide:x" class="size-4" />
        </button>
      </li>
    </ul>

    <template v-if="!cart.isEmpty" #footer>
      <div class="p-4 space-y-3">
        <div class="flex items-center justify-between text-sm">
          <span class="text-mute">Subtotal</span>
          <span class="text-paper font-medium">{{ formatMoney(cart.subtotal) }}</span>
        </div>
        <p class="text-xs text-mute">Shipping calculated at checkout.</p>
        <AppButton block size="lg" @click="close(); $router.push('/checkout')">
          Checkout
        </AppButton>
      </div>
    </template>
  </AppSheet>
</template>
