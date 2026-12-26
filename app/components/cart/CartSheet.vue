<script setup lang="ts">
const cart = useCartStore()
const { isOpen, close } = useCartSheetState()
const { formatMoney } = useMoney()
</script>

<template>
  <AppSheet v-model="isOpen" title="Your bag" side="right">
    <div v-if="cart.isEmpty" class="p-8 text-center text-mute">
      <Icon name="lucide:shopping-bag" class="size-10 mx-auto mb-3 opacity-40" />
      <p class="text-sm">Your bag is empty.</p>
      <AppButton class="mt-4" @click="close(); $router.push('/perfumes')">Shop perfumes</AppButton>
    </div>
    <ul v-else class="divide-y divide-line">
      <li v-for="line in cart.lines" :key="line.productId + line.variantId" class="flex gap-4 p-5">
        <PerfumeArt class="h-24 w-[4.75rem] shrink-0 rounded-[16px]" compact :name="line.name" :brand="line.brand" :family="line.family" :photo="mainPhoto({ image: { url: line.imageUrl } })" />
        <div class="grow min-w-0">
          <p class="truncate font-medium">{{ line.name }}</p>
          <p class="text-sm text-mute">{{ line.brand }}, {{ line.sizeMl }} ml</p>
          <div class="flex items-center justify-between mt-3">
            <QuantityStepper
              :model-value="line.qty"
              @update:model-value="(v) => cart.setQty(line.productId, line.variantId, v)"
            />
            <PriceTag :poisha="line.unitPrice * line.qty" size="md" />
          </div>
        </div>
        <button aria-label="Remove item" class="text-mute hover:text-danger shrink-0" @click="cart.remove(line.productId, line.variantId)">
          <Icon name="lucide:x" class="size-4" />
        </button>
      </li>
    </ul>

    <template v-if="!cart.isEmpty" #footer>
      <div class="space-y-3 p-5">
        <div class="flex items-center justify-between ">
          <span class="font-medium">Subtotal</span>
          <span class="font-display text-xl">{{ formatMoney(cart.subtotal) }}</span>
        </div>
        <p class="text-sm text-mute">Delivery is added at checkout.</p>
        <AppButton block size="lg" @click="close(); $router.push('/checkout')">
          Checkout
        </AppButton>
      </div>
    </template>
  </AppSheet>
</template>
