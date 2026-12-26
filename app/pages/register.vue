<script setup lang="ts">
definePageMeta({ layout: 'minimal' })
const router = useRouter()
const form = ref({ name: '', phone: '', email: '', password: '' })
const loading = ref(false)
const error = ref('')

const canSubmit = computed(() => form.value.name && isValidBdPhone(form.value.phone) && form.value.password.length >= 8)

async function register() {
  if (!canSubmit.value) return
  loading.value = true
  error.value = ''
  try {
    await $fetch('/api/auth/register', { method: 'POST', body: form.value })
    await router.push('/account')
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="max-w-sm mx-auto px-4 py-16">
    <h1 class="font-display text-3xl leading-tight sm:text-4xl mb-2 text-center">Create an account</h1>
    <p class="text-mute text-center mb-8">Optional. It saves your order history.</p>
    <form class="space-y-4" @submit.prevent="register">
      <AppField label="Full name" required><AppInput v-model="form.name" /></AppField>
      <AppField label="Phone number" required>
        <AppInput v-model="form.phone" type="tel" inputmode="numeric" placeholder="01XXXXXXXXX" />
      </AppField>
      <AppField label="Email (optional)"><AppInput v-model="form.email" type="email" /></AppField>
      <AppField label="Password" required hint="At least 8 characters">
        <AppInput v-model="form.password" type="password" autocomplete="new-password" />
      </AppField>
      <p v-if="error" class="text-sm text-danger">{{ error }}</p>
      <AppButton type="submit" block :loading="loading" :disabled="!canSubmit">Create account</AppButton>
    </form>
    <p class="text-sm text-mute text-center mt-6">
      Already have an account? <NuxtLink to="/login" class="text-ink">Log in</NuxtLink>
    </p>
  </div>
</template>
