<script setup lang="ts">
definePageMeta({ layout: 'admin' })
const { data, refresh } = await useFetch('/api/admin/collections')

const form = ref({ slug: '', name: '', description: '' })
const error = ref('')

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}
watch(() => form.value.name, (n) => { form.value.slug = slugify(n) })

async function create() {
  error.value = ''
  try {
    await $fetch('/api/admin/collections', { method: 'POST', body: { ...form.value, productIds: [], sortOrder: (data.value?.items.length || 0) } })
    form.value = { slug: '', name: '', description: '' }
    refresh()
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Failed to create collection.'
  }
}

async function remove(id: string) {
  if (!confirm('Delete this collection?')) return
  await $fetch(`/api/admin/collections/${id}`, { method: 'DELETE' })
  refresh()
}
</script>

<template>
  <div class="max-w-2xl">
    <h1 class="font-display text-2xl text-paper mb-6">Collections</h1>

    <div class="border border-line p-4 mb-6">
      <p class="text-xs text-mute-strong mb-3">New Collection</p>
      <div class="space-y-3">
        <AppInput v-model="form.name" placeholder="Name, e.g. Niche" />
        <AppInput v-model="form.description" placeholder="Short description" />
        <p class="text-xs text-mute">Slug: {{ form.slug || '—' }}</p>
        <p v-if="error" class="text-xs text-danger">{{ error }}</p>
        <AppButton size="sm" :disabled="!form.name" @click="create">Create</AppButton>
      </div>
    </div>

    <ul class="space-y-2">
      <li v-for="c in data?.items" :key="c.id" class="border border-line p-3 flex items-center justify-between">
        <div>
          <p class="text-paper">{{ c.name }}</p>
          <p class="text-xs text-mute">{{ c.description }}</p>
        </div>
        <button aria-label="Delete collection" class="text-mute hover:text-danger" @click="remove(c.id)">
          <Icon name="lucide:trash-2" class="size-4" />
        </button>
      </li>
    </ul>
  </div>
</template>
