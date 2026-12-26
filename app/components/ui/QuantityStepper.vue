<script setup lang="ts">
const props = withDefaults(defineProps<{ modelValue: number; min?: number; max?: number }>(), { min: 1, max: 50 })
const emit = defineEmits<{ 'update:modelValue': [number] }>()

function dec() {
  if (props.modelValue > props.min) emit('update:modelValue', props.modelValue - 1)
}
function inc() {
  if (props.modelValue < props.max) emit('update:modelValue', props.modelValue + 1)
}
</script>

<template>
  <div class="inline-flex items-center rounded-full border border-line-strong bg-white text-ink">
    <button
      type="button"
      aria-label="Decrease quantity"
      class="size-11 flex items-center justify-center text-mute-strong hover:text-gold active:text-gold disabled:opacity-30"
      :disabled="modelValue <= min"
      @click="dec"
    >
      <Icon name="lucide:minus" class="size-4" />
    </button>
    <span class="w-8 text-center text-sm tabular-nums" aria-live="polite">{{ modelValue }}</span>
    <button
      type="button"
      aria-label="Increase quantity"
      class="size-11 flex items-center justify-center text-mute-strong hover:text-gold active:text-gold disabled:opacity-30"
      :disabled="modelValue >= max"
      @click="inc"
    >
      <Icon name="lucide:plus" class="size-4" />
    </button>
  </div>
</template>
