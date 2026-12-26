<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  block?: boolean
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit'
}>(), {
  variant: 'primary',
  size: 'md',
  block: false,
  loading: false,
  disabled: false,
  type: 'button',
})

const variants: Record<string, string> = {
  primary: 'bg-gold text-white border border-gold hover:bg-gold-soft hover:border-gold-soft',
  secondary: 'bg-transparent text-ink border border-line-strong hover:border-ink',
  ghost: 'bg-transparent text-mute border border-transparent hover:text-ink',
  danger: 'bg-danger text-white border border-danger hover:brightness-110',
}
const sizes: Record<string, string> = {
  sm: 'text-sm px-3 py-2 min-h-[36px]',
  md: 'text-base px-5 py-3 min-h-[44px]',
  lg: 'text-base px-6 py-4 min-h-[54px]',
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    class="btn-step inline-flex items-center justify-center gap-2 font-semibold rounded-btn disabled:opacity-40 disabled:cursor-not-allowed"
    :class="[variants[variant], sizes[size], block ? 'w-full' : '']"
  >
    <Icon v-if="loading" name="lucide:loader-2" class="animate-spin size-4" />
    <slot />
  </button>
</template>

<style scoped>
/* Button hover/press, as the house motion system specifies: step 1px up on
   hover, sink 1px below rest and scale .985 on press — nothing else moves. */
.btn-step {
  transition: transform 150ms cubic-bezier(.2,.8,.2,1), background-color 150ms, border-color 150ms, color 150ms;
}
.btn-step:hover {
  transform: translateY(-1px);
}
.btn-step:active {
  transform: translateY(1px) scale(.985);
  transition-duration: 90ms;
}
@media (prefers-reduced-motion: reduce) {
  .btn-step, .btn-step:hover, .btn-step:active { transform: none; transition: background-color 150ms, border-color 150ms, color 150ms; }
}
</style>
