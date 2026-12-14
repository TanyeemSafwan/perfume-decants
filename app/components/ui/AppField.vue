<script setup lang="ts">
defineProps<{
  label: string
  required?: boolean
  error?: string
  hint?: string
  id?: string
}>()
</script>

<template>
  <label class="block" :for="id">
    <span class="text-xs text-mute-strong mb-1.5 block">
      {{ label }}<span v-if="required" class="text-gold ml-0.5">*</span>
    </span>
    <slot />
    <span v-if="hint && !error" class="text-xs text-mute mt-1 block">{{ hint }}</span>
    <span v-if="error" class="text-xs text-danger mt-1 block">{{ error }}</span>
  </label>
</template>
