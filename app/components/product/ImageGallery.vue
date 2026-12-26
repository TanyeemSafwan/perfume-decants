<script setup lang="ts">
const props = defineProps<{ images: any[]; alt: string }>()
const active = ref(0)
const current = computed(() => props.images[active.value] || props.images[0])
</script>

<template>
  <div class="relative lg:h-full">
    <div class="panel relative aspect-[4/5] bg-surface lg:aspect-auto lg:h-full">
      <!-- Only our own Cloudinary uploads can be resized; other addresses must load as they are. -->
      <NuxtImg
        v-if="current?.url.includes('res.cloudinary.com')"
        :src="current.url" :alt="current.alt || alt"
        class="absolute inset-0 w-full h-full object-cover" width="900" height="1125"
      />
      <img
        v-else-if="current"
        :src="current.url" :alt="current.alt || alt"
        class="absolute inset-0 w-full h-full object-cover"
      >
    </div>
    <div v-if="images.length > 1" class="absolute inset-x-3 bottom-3 flex gap-2 overflow-x-auto hide-scrollbar">
      <button
        v-for="(img, i) in images" :key="i"
        class="size-16 shrink-0 rounded-field border-2 overflow-hidden"
        :class="active === i ? 'border-ink' : 'border-white'"
        :aria-label="`Photo ${i + 1}`" @click="active = i"
      >
        <img :src="img.url" :alt="img.alt || alt" class="w-full h-full object-cover">
      </button>
    </div>
  </div>
</template>
