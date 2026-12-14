<template>
  <div class="min-h-screen flex flex-col">
    <SiteHeader />
    <main class="grow">
      <slot />
    </main>
    <SiteFooter />
    <ChatFab />
  </div>
</template>
