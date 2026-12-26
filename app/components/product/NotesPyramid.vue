<script setup lang="ts">
const props = defineProps<{ notes: { top: string[]; heart: string[]; base: string[] }; family?: Family }>()
const stages = computed(() => [
  { label: 'At first', notes: props.notes.top },
  { label: 'Soon after', notes: props.notes.heart },
  { label: 'What stays', notes: props.notes.base },
])
</script>

<template>
  <dl class="space-y-5">
    <div v-for="s in stages" :key="s.label" class="gap-4 sm:grid sm:grid-cols-[7rem_1fr]">
      <dt class="text-mute sm:pt-2">{{ s.label }}</dt>
      <dd class="mt-2 flex flex-wrap gap-1.5 sm:mt-0">
        <span v-for="n in s.notes" :key="n" class="flex min-h-[40px] items-center gap-2 rounded-full bg-white px-4 font-medium">
          <span v-if="family" class="size-2 rounded-full" :style="{ backgroundColor: families[family].field }" />{{ n }}
        </span>
        <span v-if="!s.notes.length" class="text-mute sm:pt-2">Not listed</span>
      </dd>
    </div>
  </dl>
</template>
