<template>
  <div class="border-t border-line">
    <details v-for="f in faqs" :key="f.q" class="group border-b border-line">
      <summary class="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-medium [&::-webkit-details-marker]:hidden">
        {{ f.q }}
        <Icon name="lucide:plus" class="size-5 shrink-0 transition-transform group-open:rotate-45" />
      </summary>
      <p class="max-w-prose pb-6 text-mute">{{ f.a }}</p>
    </details>
  </div>
</template>
