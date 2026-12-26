<script setup lang="ts">
defineProps<{ label: string; options: { value: string; label: string }[] }>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <fieldset>
    <legend class="font-semibold">{{ label }}</legend>
    <div class="mt-2">
      <button
        v-for="o in options" :key="o.value" type="button" :aria-pressed="model === o.value"
        class="flex min-h-[44px] w-full items-center gap-3 text-left lg:min-h-[36px]"
        :class="model === o.value ? 'font-medium text-ink' : 'text-mute hover:text-ink'"
        @click="model = o.value"
      >
        <span class="size-3 shrink-0 rounded-full border transition-colors" :class="model === o.value ? 'border-ink bg-juice' : 'border-line-strong'" />
        {{ o.label }}
      </button>
    </div>
  </fieldset>
</template>
