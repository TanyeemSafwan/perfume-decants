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
    <span class="mb-1.5 block text-sm font-medium">
      {{ label }}<span v-if="required" class="ml-0.5 text-mute">*</span>
    </span>
    <slot />
    <span v-if="hint && !error" class="text-sm text-mute mt-1.5 block">{{ hint }}</span>
    <span v-if="error" class="text-sm text-danger mt-1.5 block">{{ error }}</span>
  </label>
</template>
