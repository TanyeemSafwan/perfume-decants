<template>
  <div class="space-y-2">
    <details v-for="f in faqs" :key="f.q" class="faq group rounded-card bg-surface px-5 sm:px-7">
      <summary class="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-medium [&::-webkit-details-marker]:hidden">
        {{ f.q }}
        <Icon name="lucide:plus" class="size-6 shrink-0 transition-transform duration-200 ease-out-soft group-open:rotate-45" />
      </summary>
      <p class="max-w-prose pb-6 text-mute">{{ f.a }}</p>
    </details>
  </div>
</template>

<style scoped>
/* Browsers that can animate to an automatic height open smoothly; the rest open at once. */
@supports (interpolate-size: allow-keywords) {
  .faq { interpolate-size: allow-keywords; }
  .faq::details-content {
    block-size: 0;
    overflow: clip;
    opacity: 0;
    transition: block-size 240ms var(--ease-out-soft), opacity 200ms, content-visibility 240ms allow-discrete;
  }
  .faq[open]::details-content { block-size: auto; opacity: 1; }
}
</style>
