<script setup lang="ts">
definePageMeta({ layout: 'admin' })

const config = useRuntimeConfig().public
const router = useRouter()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function login() {
  loading.value = true
  error.value = ''
  try {
    await $fetch('/api/admin/auth/login', { method: 'POST', body: { email: email.value, password: password.value } })
    await router.push(`/${config.adminPanelPath}`)
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center px-4">
    <form class="w-full max-w-sm border border-line p-8" @submit.prevent="login">
      <p class="font-display text-2xl text-paper mb-1 text-center">Admin</p>
      <p class="text-xs text-mute text-center mb-8">{{ config.storeName }}</p>

      <AppField label="Email" required class="mb-4">
        <AppInput v-model="email" type="email" autocomplete="username" />
      </AppField>
      <AppField label="Password" required class="mb-6">
        <AppInput v-model="password" type="password" autocomplete="current-password" />
      </AppField>

      <p v-if="error" class="text-sm text-danger mb-4">{{ error }}</p>

      <AppButton type="submit" block :loading="loading">Log In</AppButton>
    </form>
  </div>
</template>
