<script setup lang="ts">
const props = defineProps<{ status: string }>()

const STYLES: Record<string, string> = {
  pending: 'border-mute/40 text-mute-strong',
  confirmed: 'border-gold/40 text-gold',
  decanting: 'border-gold/40 text-gold',
  packed: 'border-gold/40 text-gold',
  shipped: 'border-success/40 text-success',
  delivered: 'border-success/60 text-success bg-success/10',
  cancelled: 'border-danger/40 text-danger',
  returned: 'border-danger/40 text-danger',
}

const LABELS: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  decanting: 'Decanting',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
}

const style = computed(() => STYLES[props.status] || STYLES.pending)
const label = computed(() => LABELS[props.status] || props.status)
</script>

<template>
  <span class="inline-flex items-center border px-2 py-0.5 text-xs whitespace-nowrap" :class="style">
    {{ label }}
  </span>
</template>
