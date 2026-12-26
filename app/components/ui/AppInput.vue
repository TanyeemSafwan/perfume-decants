<script setup lang="ts">
const model = defineModel<string | number>()
defineProps<{
  type?: string
  placeholder?: string
  inputmode?: string
  autocomplete?: string
  error?: boolean
  id?: string
}>()
</script>

<template>
  <input
    :id="id"
    v-model="model"
    :type="type || 'text'"
    :placeholder="placeholder"
    :inputmode="inputmode"
    :autocomplete="autocomplete"
    class="w-full bg-white border rounded-field px-4 py-3 text-paper placeholder:text-mute/80 transition-colors duration-200 outline-none min-h-[54px]"
    :class="error ? 'border-danger' : 'border-line-strong focus:border-ink'"
  >
</template>
