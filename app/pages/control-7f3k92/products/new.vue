<script setup lang="ts">
definePageMeta({ layout: 'admin' })
const config = useRuntimeConfig().public
const saving = ref(false)
const error = ref('')

async function handleSubmit(data: any) {
  saving.value = true
  error.value = ''
  try {
    const res = await $fetch('/api/admin/products', { method: 'POST', body: data })
    await navigateTo(`/${config.adminPanelPath}/products/${res.id}`)
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Failed to create product.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="font-display text-2xl text-paper mb-6">New Product</h1>
    <ProductForm :saving="saving" :error="error" @submit="handleSubmit" />
  </div>
</template>
