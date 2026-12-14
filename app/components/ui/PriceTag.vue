<script setup lang="ts">
const props = defineProps<{ poisha: number; comparePoisha?: number | null; size?: 'sm' | 'md' | 'lg' }>()
const { formatMoney } = useMoney()
const sizeClass = computed(() => ({ sm: 'text-sm', md: 'text-base', lg: 'text-2xl font-display' }[props.size || 'md']))
</script>

<template>
  <span class="inline-flex items-baseline gap-2">
    <span class="text-gold font-medium" :class="sizeClass">{{ formatMoney(poisha) }}</span>
    <span v-if="comparePoisha && comparePoisha > poisha" class="text-mute line-through text-xs">
      {{ formatMoney(comparePoisha) }}
    </span>
  </span>
</template>
