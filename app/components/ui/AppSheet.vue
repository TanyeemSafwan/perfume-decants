<script setup lang="ts">
const props = defineProps<{ modelValue: boolean; title?: string; side?: 'right' | 'bottom' }>()
const emit = defineEmits<{ 'update:modelValue': [boolean] }>()

function close() {
  emit('update:modelValue', false)
}

watch(() => props.modelValue, (open) => {
  if (import.meta.client) document.body.style.overflow = open ? 'hidden' : ''
})
onUnmounted(() => {
  if (import.meta.client) document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="modelValue" class="fixed inset-0 z-50 bg-cognac/60" @click="close" />
    </Transition>
    <Transition :name="side === 'right' ? 'slide-right' : 'slide-up'">
      <div
        v-if="modelValue"
        class="fixed z-50 bg-bg border-line flex flex-col"
        :class="side === 'right'
          ? 'top-0 right-0 bottom-0 w-full max-w-md border-l'
          : 'left-0 right-0 bottom-0 max-h-[85vh] border-t sm:left-auto sm:right-6 sm:bottom-6 sm:w-full sm:max-w-md sm:rounded-none sm:border'"
      >
        <div class="flex items-center justify-between px-5 py-4 border-b border-line shrink-0">
          <h2 class="font-display text-xl">{{ title }}</h2>
          <button aria-label="Close" class="-mr-3 size-11 flex items-center justify-center text-mute hover:text-paper" @click="close">
            <Icon name="lucide:x" class="size-5" />
          </button>
        </div>
        <div class="overflow-y-auto grow">
          <slot />
        </div>
        <div v-if="$slots.footer" class="border-t border-line shrink-0 pb-safe">
          <slot name="footer" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 220ms ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.slide-right-enter-active, .slide-up-enter-active { transition: transform 320ms var(--ease-out-soft); }
.slide-right-leave-active, .slide-up-leave-active { transition: transform 180ms ease-in; }
.slide-right-enter-from, .slide-right-leave-to { transform: translateX(100%); }

.slide-up-enter-from, .slide-up-leave-to { transform: translateY(100%); }
</style>
