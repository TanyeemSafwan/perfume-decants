<script setup lang="ts">
const config = useRuntimeConfig().public
const route = useRoute()
const { data: me, refresh } = await useFetch('/api/admin/auth/me')

const navItems = computed(() => [
  { label: 'Dashboard', to: `/${config.adminPanelPath}`, icon: 'lucide:layout-dashboard' },
  { label: 'Orders', to: `/${config.adminPanelPath}/orders`, icon: 'lucide:package' },
  { label: 'Products', to: `/${config.adminPanelPath}/products`, icon: 'lucide:flask-conical' },
  { label: 'Collections', to: `/${config.adminPanelPath}/collections`, icon: 'lucide:layers' },
  { label: 'Settings', to: `/${config.adminPanelPath}/settings`, icon: 'lucide:settings' },
])

const isLoginPage = computed(() => route.path.endsWith('/login'))

async function logout() {
  await $fetch('/api/admin/auth/logout', { method: 'POST' })
  await navigateTo(`/${config.adminPanelPath}/login`)
}
</script>

<template>
  <div v-if="isLoginPage" class="min-h-screen bg-bg">
    <slot />
  </div>
  <div v-else class="min-h-screen bg-bg flex">
    <aside class="hidden md:flex w-56 shrink-0 border-r border-line flex-col">
      <div class="px-5 py-5 border-b border-line">
        <p class="font-display text-lg text-paper">Admin</p>
        <p class="text-xs text-mute">{{ me?.email }}</p>
      </div>
      <nav class="flex flex-col py-3 grow">
        <NuxtLink
          v-for="item in navItems" :key="item.to" :to="item.to"
          class="flex items-center gap-3 px-5 py-3 text-sm text-mute-strong hover:text-paper hover:bg-surface"
          active-class="text-gold bg-surface"
        >
          <Icon :name="item.icon" class="size-4" />
          {{ item.label }}
        </NuxtLink>
      </nav>
      <button class="flex items-center gap-3 px-5 py-4 text-sm text-mute hover:text-danger border-t border-line" @click="logout">
        <Icon name="lucide:log-out" class="size-4" /> Log out
      </button>
    </aside>

    <div class="flex-1 min-w-0">
      <div class="md:hidden flex items-center justify-between px-4 h-14 border-b border-line">
        <p class="font-display text-lg text-paper">Admin</p>
        <button class="text-mute text-xs" @click="logout">Log out</button>
      </div>
      <!-- Mobile bottom tab bar -->
      <nav class="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-line flex pb-safe">
        <NuxtLink
          v-for="item in navItems" :key="item.to" :to="item.to"
          class="flex-1 flex flex-col items-center gap-1 py-2.5 text-xs text-mute"
          active-class="text-gold"
        >
          <Icon :name="item.icon" class="size-5" />
          {{ item.label }}
        </NuxtLink>
      </nav>
      <main class="p-4 sm:p-6 pb-20 md:pb-6">
        <slot />
      </main>
    </div>
  </div>
</template>
