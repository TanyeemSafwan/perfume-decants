<script setup lang="ts">
definePageMeta({ layout: 'admin' })
const config = useRuntimeConfig().public
const route = useRoute()
const saving = ref(false)
const error = ref('')

const { data } = await useFetch(`/api/admin/products/${route.params.id}`)

async function handleSubmit(formData: any) {
  saving.value = true
  error.value = ''
  try {
    await $fetch(`/api/admin/products/${route.params.id}`, { method: 'PUT', body: formData })
    await navigateTo(`/${config.adminPanelPath}/products`)
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Failed to save product.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="font-display text-2xl text-paper mb-6">Edit Product</h1>
    <ProductForm v-if="data" :initial="data" :saving="saving" :error="error" @submit="handleSubmit" />
  </div>
</template>
