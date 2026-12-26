<script setup lang="ts">
const props = defineProps<{
  brand?: string
  name?: string
  family?: string
  photo?: string
  ml?: number
  fill?: number
  compact?: boolean
}>()

const tone = computed(() => families[(props.family as Family) || 'fresh'] ?? families.fresh)
</script>

<template>
  <div class="relative overflow-hidden" :class="photo ? 'bg-surface' : ''" :style="photo ? undefined : { backgroundColor: tone.field }">
    <img v-if="photo" :src="photo" :alt="`${brand} ${name}`" class="absolute inset-0 h-full w-full object-cover" loading="lazy">
    <DecantVial
      v-else
      class="vial absolute left-1/2 -translate-x-1/2"
      :class="compact ? 'top-[8%] h-[84%]' : 'top-[7%] h-[86%]'"
      :brand="brand" :name="name" :ml="ml" :fill="fill" :liquid="tone.liquid" :label="!compact"
    />
  </div>
</template>
