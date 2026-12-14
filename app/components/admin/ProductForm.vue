<script setup lang="ts">
const props = defineProps<{ initial?: any; saving?: boolean; error?: string }>()
const emit = defineEmits<{ submit: [any] }>()

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

const form = ref(props.initial ? structuredClone(toRaw(props.initial)) : {
  slug: '', name: '', brand: '', concentration: 'EDP', gender: 'unisex',
  shortDescription: '', description: '',
  notes: { top: [], heart: [], base: [] },
  accords: [], longevity: 3, sillage: 3,
  variants: [], stockMode: 'none', bottleStockMl: null,
  images: [], status: 'draft', featured: false, tags: [], collectionSlugs: [],
})

const notesTopText = ref(form.value.notes.top.join(', '))
const notesHeartText = ref(form.value.notes.heart.join(', '))
const notesBaseText = ref(form.value.notes.base.join(', '))
const accordsText = ref(form.value.accords.join(', '))
const tagsText = ref(form.value.tags.join(', '))

const slugTouched = ref(!!props.initial)
watch(() => form.value.name, (name) => {
  if (!slugTouched.value) form.value.slug = slugify(name)
})

const localError = ref('')

function handleSubmit() {
  localError.value = ''
  form.value.notes.top = notesTopText.value.split(',').map((s) => s.trim()).filter(Boolean)
  form.value.notes.heart = notesHeartText.value.split(',').map((s) => s.trim()).filter(Boolean)
  form.value.notes.base = notesBaseText.value.split(',').map((s) => s.trim()).filter(Boolean)
  form.value.accords = accordsText.value.split(',').map((s) => s.trim()).filter(Boolean)
  form.value.tags = tagsText.value.split(',').map((s) => s.trim()).filter(Boolean)

  if (form.value.variants.length === 0) {
    localError.value = 'Add at least one size before saving.'
    return
  }
  emit('submit', form.value)
}
</script>

<template>
  <form class="space-y-8 max-w-3xl" @submit.prevent="handleSubmit">
    <div class="grid sm:grid-cols-2 gap-4">
      <AppField label="Brand" required>
        <AppInput v-model="form.brand" placeholder="e.g. Creed" />
      </AppField>
      <AppField label="Name" required>
        <AppInput v-model="form.name" placeholder="e.g. Aventus" />
      </AppField>
    </div>

    <AppField label="Slug" required hint="Used in the product URL">
      <AppInput v-model="form.slug" @input="slugTouched = true" />
    </AppField>

    <div class="grid sm:grid-cols-3 gap-4">
      <AppField label="Concentration">
        <select v-model="form.concentration" class="w-full bg-surface border border-line px-3 py-2.5 text-paper">
          <option v-for="c in ['EDC','EDT','EDP','Parfum','Extrait','Oil']" :key="c" :value="c">{{ c }}</option>
        </select>
      </AppField>
      <AppField label="Gender">
        <select v-model="form.gender" class="w-full bg-surface border border-line px-3 py-2.5 text-paper">
          <option value="men">Men</option><option value="women">Women</option><option value="unisex">Unisex</option>
        </select>
      </AppField>
      <AppField label="Status">
        <select v-model="form.status" class="w-full bg-surface border border-line px-3 py-2.5 text-paper">
          <option value="draft">Draft</option><option value="active">Active</option><option value="archived">Archived</option>
        </select>
      </AppField>
    </div>

    <AppField label="Short Description" hint="Shown on product cards, max 240 chars">
      <AppInput v-model="form.shortDescription" />
    </AppField>
    <AppField label="Full Description">
      <textarea v-model="form.description" rows="4" class="w-full bg-surface border border-line px-4 py-3 text-paper outline-none focus:border-gold" />
    </AppField>

    <div>
      <p class="text-xs text-mute-strong mb-3">Fragrance Notes (comma-separated)</p>
      <div class="grid sm:grid-cols-3 gap-3">
        <AppField label="Top"><AppInput v-model="notesTopText" /></AppField>
        <AppField label="Heart"><AppInput v-model="notesHeartText" /></AppField>
        <AppField label="Base"><AppInput v-model="notesBaseText" /></AppField>
      </div>
    </div>

    <div class="grid sm:grid-cols-2 gap-4">
      <AppField label="Accords (comma-separated)"><AppInput v-model="accordsText" placeholder="smoky, fruity, woody" /></AppField>
      <AppField label="Tags (comma-separated)"><AppInput v-model="tagsText" placeholder="bestseller, niche" /></AppField>
    </div>

    <div class="grid sm:grid-cols-2 gap-4">
      <AppField label="Longevity (1-5)"><AppInput v-model.number="form.longevity" type="number" /></AppField>
      <AppField label="Sillage (1-5)"><AppInput v-model.number="form.sillage" type="number" /></AppField>
    </div>

    <label class="flex items-center gap-2 text-sm text-paper">
      <input v-model="form.featured" type="checkbox" class="size-4"> Featured on homepage
    </label>

    <div>
      <p class="text-xs text-mute-strong mb-3">Images</p>
      <ImageUploader v-model="form.images" />
    </div>

    <div>
      <p class="text-xs text-mute-strong mb-3">Stock Tracking</p>
      <select v-model="form.stockMode" class="bg-surface border border-line px-3 py-2.5 text-paper mb-3">
        <option value="none">None (just availability toggle)</option>
        <option value="units">Units per size</option>
        <option value="pool">Shared bottle pool (ml)</option>
      </select>
      <AppField v-if="form.stockMode === 'pool'" label="Bottle stock remaining (ml)">
        <AppInput v-model.number="form.bottleStockMl" type="number" />
      </AppField>
    </div>

    <div>
      <p class="text-xs text-mute-strong mb-3">Decant Sizes <span class="text-gold">*</span></p>
      <VariantEditor v-model="form.variants" />
    </div>

    <p v-if="localError || error" class="text-sm text-danger">{{ localError || error }}</p>

    <div class="flex gap-3">
      <AppButton type="submit" :loading="saving">Save Product</AppButton>
    </div>
  </form>
</template>
