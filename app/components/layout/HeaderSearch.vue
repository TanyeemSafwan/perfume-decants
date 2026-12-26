<script setup lang="ts">
const route = useRoute()
const open = ref(false)
const text = ref('')
const root = ref<HTMLElement>()
const field = ref<HTMLInputElement>()
const toggle = ref<HTMLButtonElement>()

async function show() {
  text.value = String(route.query.search ?? '')
  open.value = true
  await nextTick()
  field.value?.focus()
}
function close(returnFocus = false) {
  open.value = false
  if (returnFocus) toggle.value?.focus()
}
function submit() {
  const search = text.value.trim()
  close()
  navigateTo({ path: '/perfumes', query: search ? { search } : {} })
}
// Closes when focus or a click moves elsewhere.
function onFocusOut(e: FocusEvent) {
  if (e.relatedTarget && !root.value?.contains(e.relatedTarget as Node)) close()
}
function onPointerDown(e: PointerEvent) {
  if (open.value && !root.value?.contains(e.target as Node)) close()
}
onMounted(() => document.addEventListener('pointerdown', onPointerDown))
onUnmounted(() => document.removeEventListener('pointerdown', onPointerDown))
</script>

<template>
  <div ref="root" @focusout="onFocusOut" @keydown.esc="close(true)">
    <button
      ref="toggle" type="button" aria-label="Search perfumes" :aria-expanded="open"
      class="press flex size-11 items-center justify-center rounded-full hover:bg-surface" @click="show"
    >
      <Icon name="lucide:search" class="size-5" />
    </button>

    <Transition name="search">
      <form v-if="open" role="search" class="absolute inset-y-0 right-0 z-10 flex w-full items-center rounded-full bg-white pl-2 pr-2 sm:w-[28rem]" @submit.prevent="submit">
        <label class="relative grow">
          <span class="sr-only">Search perfumes or brands</span>
          <Icon name="lucide:search" class="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-mute" />
          <input
            ref="field" v-model="text" type="search" enterkeyhint="search" autocomplete="off" placeholder="Search perfumes or brands"
            class="h-11 w-full rounded-full border border-transparent bg-surface pl-11 pr-3 outline-none placeholder:text-mute"
          >
        </label>
        <button type="button" aria-label="Close search" class="press ml-1 flex size-11 shrink-0 items-center justify-center" @click="close(true)">
          <Icon name="lucide:x" class="size-5" />
        </button>
      </form>
    </Transition>
  </div>
</template>

<style scoped>
/* The field opens from the search icon outwards. clip-path widens it without moving anything around it. */
.search-enter-active { transition: opacity 220ms var(--ease-out-soft), transform 220ms var(--ease-out-soft), clip-path 220ms var(--ease-out-soft); }
.search-leave-active { transition: opacity 160ms ease-in, transform 160ms ease-in, clip-path 160ms ease-in; }
.search-enter-from, .search-leave-to { opacity: 0; transform: translateY(-8px); clip-path: inset(0 0 0 55%); }
.search-enter-to, .search-leave-from { clip-path: inset(0); }
</style>
