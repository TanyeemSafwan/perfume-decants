<script setup lang="ts">
defineProps<{ class?: string }>()
</script>

<template>
  <div class="animate-pulse bg-line/50" :class="$props.class" />
</template>
