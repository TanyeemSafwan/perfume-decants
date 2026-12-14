<script setup lang="ts">
const props = defineProps<{ variants: any[]; modelValue: string | null }>()
const emit = defineEmits<{ 'update:modelValue': [string] }>()
const { formatMoney } = useMoney()

const available = computed(() => props.variants.filter((v) => v.isAvailable))

function select(id: string) {
  emit('update:modelValue', id)
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-for="v in available" :key="v.id"
      type="button"
      class="rounded-btn border bg-white px-3 py-2 text-xs sm:text-sm text-left transition-colors duration-200 min-h-[44px] min-w-[72px]"
      :class="modelValue === v.id
        ? 'border-gold text-gold bg-gold/10'
        : 'border-line-strong text-paper hover:border-gold/50'"
      @click="select(v.id)"
    >
      <span class="block font-medium">{{ v.sizeMl }}ml</span>
      <span class="block text-xs opacity-80">{{ formatMoney(v.price) }}</span>
    </button>
  </div>
</template>
