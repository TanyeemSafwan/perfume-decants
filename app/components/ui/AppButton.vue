<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'juice' | 'clear' | 'ghost' | 'danger'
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
  juice: 'bg-juice text-ink border border-juice hover:bg-white hover:border-white',
  clear: 'bg-white/12 text-white border border-transparent hover:bg-white/22',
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
    class="press inline-flex items-center justify-center gap-2 font-semibold rounded-btn disabled:opacity-40 disabled:cursor-not-allowed"
    :class="[variants[variant], sizes[size], block ? 'w-full' : '']"
  >
    <Icon v-if="loading" name="lucide:loader-2" class="animate-spin size-4" />
    <slot />
  </button>
</template>
