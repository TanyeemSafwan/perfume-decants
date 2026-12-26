<script setup lang="ts">
const { data: me } = await useFetch('/api/auth/me')
if (!me.value?.user) {
  await navigateTo('/login')
}
const router = useRouter()
async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await router.push('/')
}
</script>

<template>
  <div class="max-w-xl mx-auto px-4 py-12">
    <h1 class="font-display text-3xl leading-tight sm:text-4xl mb-6">My Account</h1>
    <div v-if="me?.user" class="border border-line-strong p-5 mb-6">
      <p class="text-paper">{{ me.user.name }}</p>
      <p class="text-sm text-mute">{{ me.user.phone }}</p>
      <p v-if="me.user.email" class="text-sm text-mute">{{ me.user.email }}</p>
    </div>
    <div class="flex gap-3">
      <AppButton variant="secondary" @click="$router.push('/account/orders')">Order History</AppButton>
      <AppButton variant="ghost" @click="logout">Log Out</AppButton>
    </div>
  </div>
</template>
