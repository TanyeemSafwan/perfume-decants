<script setup lang="ts">
const props = defineProps<{ variants: any[]; modelValue: string | null }>()
const emit = defineEmits<{ 'update:modelValue': [string] }>()
const { formatMoney } = useMoney()

const available = computed(() => props.variants.filter((v) => v.isAvailable))
</script>

<template>
  <!-- Each size is drawn as a vial whose height grows with its ml. -->
  <div class="flex flex-wrap items-stretch gap-2" role="group" aria-label="Size">
    <button
      v-for="v in available" :key="v.id"
      type="button" :aria-pressed="modelValue === v.id"
      class="flex min-w-[4.5rem] flex-col items-center justify-end rounded-btn border px-3 pb-2 pt-3 transition-colors"
      :class="modelValue === v.id ? 'border-ink bg-ink text-white' : 'border-line-strong bg-white text-ink hover:border-ink'"
      @click="emit('update:modelValue', v.id)"
    >
      <span class="flex flex-col items-center" aria-hidden="true">
        <span class="h-2 w-2.5 rounded-t-[2px] bg-current" />
        <span class="w-4 rounded-b-[5px] border-[1.5px] border-current" :style="{ height: `${14 + v.sizeMl * 3.4}px` }" />
      </span>
      <span class="mt-2 font-display text-base leading-none">{{ v.sizeMl }} ml</span>
      <span class="mt-1 text-xs opacity-75">{{ formatMoney(v.price) }}</span>
    </button>
  </div>
</template>
