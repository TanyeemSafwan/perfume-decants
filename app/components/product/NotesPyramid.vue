<script setup lang="ts">
defineProps<{ notes: { top: string[]; heart: string[]; base: string[] } }>()
</script>

<template>
  <dl class="divide-y divide-line border-y border-line">
    <div v-for="(group, label) in { 'At first': notes.top, 'Soon after': notes.heart, 'What stays': notes.base }" :key="label" class="grid grid-cols-[8rem_1fr] gap-4 py-3.5">
      <dt class="text-mute">{{ label }}</dt>
      <dd class="font-medium">{{ group.join(', ') || 'Not listed' }}</dd>
    </div>
  </dl>
</template>
