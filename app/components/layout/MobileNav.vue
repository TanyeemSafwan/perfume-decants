<script setup lang="ts">
defineProps<{ modelValue: boolean; links: { label: string; to: string }[] }>()
const emit = defineEmits<{ 'update:modelValue': [boolean] }>()
const config = useRuntimeConfig().public

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <AppSheet :model-value="modelValue" title="Menu" side="right" @update:model-value="close">
    <nav class="flex flex-col px-5">
      <NuxtLink
        v-for="link in links" :key="link.to" :to="link.to"
        class="flex min-h-[52px] items-center border-b border-line text-base"
        active-class="text-gold"
        @click="close"
      >{{ link.label }}</NuxtLink>
      <a :href="`tel:${config.storePhone}`" class="flex min-h-[52px] items-center gap-2 text-base">
        <Icon name="lucide:phone" class="size-4" /> {{ config.storePhone }}
      </a>
    </nav>
  </AppSheet>
</template>
