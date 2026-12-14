<script setup lang="ts">
defineProps<{ notes: { top: string[]; heart: string[]; base: string[] } }>()
</script>

<template>
  <div class="grid grid-cols-3 gap-4 text-center">
    <div v-for="(group, label) in { Top: notes.top, Heart: notes.heart, Base: notes.base }" :key="label">
      <p class="text-xs text-gold mb-2">{{ label }}</p>
      <p class="text-sm text-mute-strong leading-relaxed">{{ group.join(', ') || '—' }}</p>
    </div>
  </div>
</template>
