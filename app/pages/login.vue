<script setup lang="ts">
definePageMeta({ layout: 'minimal' })
const router = useRouter()
const phone = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function login() {
  loading.value = true
  error.value = ''
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: { phone: phone.value, password: password.value } })
    await router.push('/account')
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="max-w-sm mx-auto px-4 py-16">
    <h1 class="font-display text-3xl leading-tight sm:text-4xl mb-2 text-center">Log in</h1>
    <p class="text-mute text-center mb-8">You can order without an account. Log in to see your past orders.</p>
    <form class="space-y-4" @submit.prevent="login">
      <AppField label="Phone number" required>
        <AppInput v-model="phone" type="tel" inputmode="numeric" placeholder="01XXXXXXXXX" />
      </AppField>
      <AppField label="Password" required>
        <AppInput v-model="password" type="password" autocomplete="current-password" />
      </AppField>
      <p v-if="error" class="text-sm text-danger">{{ error }}</p>
      <AppButton type="submit" block :loading="loading">Log in</AppButton>
    </form>
    <p class="text-sm text-mute text-center mt-6">
      No account? <NuxtLink to="/register" class="text-ink">Create one</NuxtLink>
    </p>
  </div>
</template>
