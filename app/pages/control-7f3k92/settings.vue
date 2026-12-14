<script setup lang="ts">
definePageMeta({ layout: 'admin' })
const { data, refresh } = await useFetch('/api/admin/settings')

const form = ref(data.value ? structuredClone(toRaw(data.value)) : null)
const saving = ref(false)
const saved = ref(false)

function freeShippingTaka() {
  return form.value?.freeShippingThreshold ? form.value.freeShippingThreshold / 100 : ''
}
function setFreeShippingTaka(v: string) {
  if (!form.value) return
  form.value.freeShippingThreshold = v ? Math.round(Number(v) * 100) : null
}

async function save() {
  if (!form.value) return
  saving.value = true
  try {
    await $fetch('/api/admin/settings', { method: 'PUT', body: form.value })
    saved.value = true
    setTimeout(() => { saved.value = false }, 2000)
    refresh()
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div v-if="form" class="max-w-xl">
    <h1 class="font-display text-2xl text-paper mb-6">Settings</h1>

    <div class="space-y-4">
      <AppField label="Store Name"><AppInput v-model="form.storeName" /></AppField>
      <AppField label="Store Phone"><AppInput v-model="form.storePhone" /></AppField>
      <AppField label="Messenger URL"><AppInput v-model="form.messengerUrl" /></AppField>
      <AppField label="WhatsApp URL (optional)"><AppInput v-model="form.whatsappUrl" /></AppField>
      <AppField label="Announcement Bar Text"><AppInput v-model="form.announcementText" /></AppField>
      <AppField label="Default Shipping Fee (৳)">
        <AppInput :model-value="form.defaultShippingFee / 100" type="number" @update:model-value="(v) => form.defaultShippingFee = Math.round(Number(v) * 100)" />
      </AppField>
      <AppField label="Free Shipping Threshold (৳, blank = disabled)">
        <AppInput :model-value="freeShippingTaka()" type="number" @update:model-value="setFreeShippingTaka" />
      </AppField>
      <AppField label="Minimum Order Value (৳)">
        <AppInput :model-value="form.minimumOrderValue / 100" type="number" @update:model-value="(v) => form.minimumOrderValue = Math.round(Number(v) * 100)" />
      </AppField>
      <label class="flex items-center gap-2 text-sm text-paper">
        <input v-model="form.maintenanceMode" type="checkbox" class="size-4"> Maintenance mode
      </label>
    </div>

    <div class="mt-6 flex items-center gap-3">
      <AppButton :loading="saving" @click="save">Save Settings</AppButton>
      <span v-if="saved" class="text-xs text-success">Saved</span>
    </div>
  </div>
</template>
