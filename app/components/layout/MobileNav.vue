<script setup lang="ts">
type Link = { label: string; to: string }
defineProps<{ modelValue: boolean; shop: Link[]; help: Link[] }>()
const emit = defineEmits<{ 'update:modelValue': [boolean] }>()
const config = useRuntimeConfig().public

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <AppSheet :model-value="modelValue" title="Menu" side="right" @update:model-value="close">
    <nav class="flex flex-col px-5 py-4">
      <NuxtLink
        v-for="link in shop" :key="link.to" :to="link.to"
        class="flex min-h-[56px] items-center font-display text-2xl"
        @click="close"
      >{{ link.label }}</NuxtLink>
      <div class="mt-4 flex flex-col border-t border-line pt-4">
        <NuxtLink v-for="link in help" :key="link.to" :to="link.to" class="flex min-h-[48px] items-center" @click="close">{{ link.label }}</NuxtLink>
        <NuxtLink to="/p/about" class="flex min-h-[48px] items-center" @click="close">About us</NuxtLink>
        <a :href="`tel:${config.storePhone}`" class="flex min-h-[48px] items-center gap-2">
          <Icon name="lucide:phone" class="size-4" /> {{ config.storePhone }}
        </a>
      </div>
    </nav>
  </AppSheet>
</template>
