<script setup lang="ts">
/**
 * Uploads directly from the browser to Cloudinary using a signature fetched
 * from /api/admin/uploads/sign — the file itself never passes through a
 * Netlify Function, which sidesteps the function payload-size limit.
 */
const images = defineModel<any[]>({ required: true })
const uploading = ref(false)
const error = ref('')
const fileInput = ref<HTMLInputElement>()

async function handleFiles(files: FileList | null) {
  if (!files || files.length === 0) return
  uploading.value = true
  error.value = ''
  try {
    const sig = await $fetch('/api/admin/uploads/sign', { method: 'POST' })
    for (const file of Array.from(files)) {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('api_key', sig.apiKey)
      formData.append('timestamp', String(sig.timestamp))
      formData.append('signature', sig.signature)
      formData.append('folder', sig.folder)

      const res = await $fetch<any>(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      })

      images.value = [...images.value, {
        publicId: res.public_id,
        url: res.secure_url,
        alt: '',
        width: res.width,
        height: res.height,
      }]
    }
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Upload failed. Check Cloudinary is configured in .env.'
  } finally {
    uploading.value = false
    if (fileInput.value) fileInput.value.value = ''
  }
}

function removeImage(i: number) {
  images.value = images.value.filter((_, idx) => idx !== i)
}

function moveFirst(i: number) {
  const copy = [...images.value]
  const [img] = copy.splice(i, 1)
  images.value = [img, ...copy]
}
</script>

<template>
  <div>
    <div class="flex flex-wrap gap-3 mb-3">
      <div v-for="(img, i) in images" :key="img.publicId" class="relative size-24 group">
        <img :src="img.url" class="w-full h-full object-cover" :class="i === 0 ? 'ring-2 ring-gold' : ''">
        <span v-if="i === 0" class="absolute top-1 left-1 bg-gold text-white text-[9px] px-1">Main</span>
        <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 transition-opacity">
          <button v-if="i !== 0" type="button" aria-label="Make main image" class="text-paper" @click="moveFirst(i)">
            <Icon name="lucide:star" class="size-4" />
          </button>
          <button type="button" aria-label="Remove image" class="text-paper" @click="removeImage(i)">
            <Icon name="lucide:trash-2" class="size-4" />
          </button>
        </div>
      </div>
      <label class="size-24 border border-dashed border-line-strong flex flex-col items-center justify-center text-mute cursor-pointer hover:border-gold hover:text-gold">
        <Icon v-if="!uploading" name="lucide:upload" class="size-5 mb-1" />
        <Icon v-else name="lucide:loader-2" class="size-5 mb-1 animate-spin" />
        <span class="text-xs">Upload</span>
        <input ref="fileInput" type="file" accept="image/*" multiple class="hidden" @change="handleFiles(($event.target as HTMLInputElement).files)">
      </label>
    </div>
    <p v-if="error" class="text-xs text-danger">{{ error }}</p>
  </div>
</template>
