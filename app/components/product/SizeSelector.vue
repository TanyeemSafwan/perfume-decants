<script setup lang="ts">
const props = defineProps<{ variants: any[]; modelValue: string | null }>()
const emit = defineEmits<{ 'update:modelValue': [string] }>()
const { formatMoney } = useMoney()

const available = computed(() => props.variants.filter((v) => v.isAvailable))
const largest = computed(() => Math.max(...available.value.map((v) => v.sizeMl)))
</script>

<template>
  <!-- The gauge in each button shows that size's share of the largest one. -->
  <div class="grid gap-2 sm:grid-cols-4" :class="available.length % 3 === 1 ? 'grid-cols-2' : 'grid-cols-3'" role="group" aria-label="Size">
    <button
      v-for="v in available" :key="v.id"
      type="button" :aria-pressed="modelValue === v.id"
      class="relative flex min-h-[96px] flex-col items-start justify-between border p-3 pr-7 text-left transition-colors"
      :class="modelValue === v.id ? 'border-ink bg-ink text-white' : 'border-line-strong hover:border-ink'"
      @click="emit('update:modelValue', v.id)"
    >
      <span class="font-display text-xl leading-none">{{ v.sizeMl }} ml</span>
      <span class="font-medium">{{ formatMoney(v.price) }}</span>
      <span class="absolute inset-y-3 right-3 flex w-2.5 items-end overflow-hidden rounded-b-full border border-t-0" :class="modelValue === v.id ? 'border-white/50' : 'border-line-strong'" aria-hidden="true">
        <span class="w-full bg-juice" :style="{ height: `${(v.sizeMl / largest) * 92}%` }" />
      </span>
    </button>
  </div>
</template>
