<script setup lang="ts">
const props = defineProps<{ images: any[]; alt: string }>()
const active = ref(0)
const current = computed(() => props.images[active.value] || props.images[0])
</script>

<template>
  <div>
    <div class="relative aspect-square rounded-card bg-surface overflow-hidden mb-3">
      <NuxtImg
        v-if="current"
        :src="current.url" :alt="current.alt || alt"
        class="absolute inset-0 w-full h-full object-cover" width="700" height="700"
      />
    </div>
    <div v-if="images.length > 1" class="flex gap-2 overflow-x-auto hide-scrollbar">
      <button
        v-for="(img, i) in images" :key="i"
        class="size-16 shrink-0 rounded-btn border overflow-hidden"
        :class="active === i ? 'border-gold' : 'border-line'"
        @click="active = i"
      >
        <img :src="img.url" :alt="img.alt || alt" class="w-full h-full object-cover">
      </button>
    </div>
  </div>
</template>
