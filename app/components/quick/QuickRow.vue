<script setup lang="ts">
/** One perfume in the quick order list: its sizes add straight to the bag, and "Get info" opens the side panel. */
defineProps<{ product: any }>()
defineEmits<{ info: [] }>()
</script>

<template>
  <div class="mb-2 flex items-start gap-4 rounded-card bg-surface p-3 sm:gap-5 sm:p-3.5">
    <button type="button" class="press shrink-0" tabindex="-1" aria-hidden="true" @click="$emit('info')">
      <PerfumeArt
        class="h-28 w-[5.5rem] rounded-[16px] sm:h-32 sm:w-[6.5rem]" compact
        :brand="product.brand" :name="product.name" :family="scentFamily(product.notes)" :photo="mainPhoto(product)"
      />
    </button>
    <div class="min-w-0 grow pt-1 sm:pt-2">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <p class="text-sm text-mute">{{ product.brand }}</p>
          <h3 class="text-lg font-semibold leading-snug">{{ product.name }}</h3>
        </div>
        <button
          type="button" class="press flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-medium hover:border-ink"
          :aria-label="`Get info about ${product.name}`" @click="$emit('info')"
        >
          <Icon name="lucide:info" class="size-4" /><span class="sm:hidden">Info</span><span class="hidden sm:inline">Get info</span>
        </button>
      </div>
      <QuickSizes class="mt-3" :product="product" />
    </div>
  </div>
</template>
