<script setup lang="ts">
const props = defineProps<{ modelValue: boolean; title?: string; side?: 'right' | 'bottom' }>()
const emit = defineEmits<{ 'update:modelValue': [boolean] }>()

function close() {
  emit('update:modelValue', false)
}

const panel = ref<HTMLElement>()
let cameFrom: HTMLElement | null = null
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
}

// Escape closes it, and the keyboard goes back to the button that opened it.
watch(() => props.modelValue, async (open) => {
  if (!import.meta.client) return
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) {
    cameFrom = document.activeElement as HTMLElement | null
    window.addEventListener('keydown', onKey)
    await nextTick()
    panel.value?.focus()
  } else {
    window.removeEventListener('keydown', onKey)
    cameFrom?.focus({ preventScroll: true })
  }
})
onUnmounted(() => {
  if (!import.meta.client) return
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="modelValue" class="fixed inset-0 z-50 bg-cognac/60" @click="close" />
    </Transition>
    <Transition :name="side === 'right' ? 'slide-right' : 'slide-up'">
      <div
        v-if="modelValue" ref="panel" role="dialog" aria-modal="true" :aria-label="title" tabindex="-1"
        class="fixed z-50 bg-bg border-line flex flex-col outline-none"
        :class="side === 'right'
          ? 'inset-y-3 right-3 w-[calc(100%-1.5rem)] max-w-md rounded-panel overflow-hidden'
          : 'inset-x-3 bottom-3 max-h-[85vh] rounded-panel overflow-hidden sm:left-auto sm:w-full sm:max-w-md'"
      >
        <div class="flex items-center justify-between py-3.5 pl-6 pr-3.5 shrink-0">
          <h2 class="font-display text-xl">{{ title }}</h2>
          <button aria-label="Close" class="press size-11 flex items-center justify-center rounded-full bg-surface hover:bg-surface-raised" @click="close">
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
.slide-right-enter-from, .slide-right-leave-to { transform: translateX(calc(100% + 1rem)); }

.slide-up-enter-from, .slide-up-leave-to { transform: translateY(calc(100% + 1rem)); }
</style>
