<script setup lang="ts">
const props = defineProps<{ status: string; history: { status: string; at: string }[] }>()

const STAGES = ['pending', 'confirmed', 'decanting', 'packed', 'shipped', 'delivered']
const LABELS: Record<string, string> = {
  pending: 'Order Placed', confirmed: 'Confirmed', decanting: 'Decanting',
  packed: 'Packed', shipped: 'Shipped', delivered: 'Delivered',
}

const isTerminalBad = computed(() => ['cancelled', 'returned'].includes(props.status))
const currentIndex = computed(() => STAGES.indexOf(props.status))

function timeFor(stage: string) {
  const entry = props.history.find((h) => h.status === stage)
  return entry ? new Date(entry.at).toLocaleString('en-BD', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : null
}
</script>

<template>
  <div>
    <AppBadge v-if="isTerminalBad" tone="danger" class="mb-4">{{ status === 'cancelled' ? 'Order Cancelled' : 'Returned' }}</AppBadge>
    <ol class="space-y-0">
      <li v-for="(stage, i) in STAGES" :key="stage" class="flex gap-4">
        <div class="flex flex-col items-center">
          <div
            class="size-3 rounded-full border-2 shrink-0"
            :class="i <= currentIndex && !isTerminalBad ? 'bg-gold border-gold' : 'bg-transparent border-line-strong'"
          />
          <div v-if="i < STAGES.length - 1" class="w-px grow min-h-[2.5rem]" :class="i < currentIndex && !isTerminalBad ? 'bg-gold' : 'bg-line'" />
        </div>
        <div class="pb-8">
          <p class="text-sm" :class="i <= currentIndex && !isTerminalBad ? 'text-paper' : 'text-mute'">{{ LABELS[stage] }}</p>
          <p v-if="timeFor(stage)" class="text-xs text-mute">{{ timeFor(stage) }}</p>
        </div>
      </li>
    </ol>
  </div>
</template>
