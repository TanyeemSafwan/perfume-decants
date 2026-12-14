<template>
  <div class="min-h-screen flex flex-col">
    <AnnounceBar />
    <SiteHeader />
    <main class="grow">
      <slot />
    </main>
    <SiteFooter />
    <ChatFab />
  </div>
</template>
