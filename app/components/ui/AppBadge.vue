<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'default' | 'gold' | 'danger' | 'success' | 'mute' }>(), { tone: 'default' })
const tones: Record<string, string> = {
  default: 'border-line text-paper',
  gold: 'border-gold/40 text-gold bg-gold/10',
  danger: 'border-danger/40 text-danger bg-danger/10',
  success: 'border-success/40 text-success bg-success/10',
  mute: 'border-line text-mute',
}
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium"
    :class="tones[tone]"
  ><slot /></span>
</template>
