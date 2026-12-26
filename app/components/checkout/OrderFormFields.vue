<script setup lang="ts">
/**
 * Contact + delivery address fields shared by /checkout and /order (quick
 * page) — one form markup, two call sites. Phone is required with BD mobile
 * validation; email is optional with no asterisk, matching the store's
 * "phone is identity, email is a courtesy" rule throughout.
 */
const form = defineModel<{
  name: string
  phone: string
  email: string
  division: string
  district: string
  area: string
  address: string
  landmark: string
  note: string
}>({ required: true })

const { divisions, districtsFor } = useBangladeshGeo()
const districts = computed(() => districtsFor(form.value.division))

watch(() => form.value.division, () => { form.value.district = '' })

const phoneError = computed(() => {
  if (!form.value.phone) return undefined
  return isValidBdPhone(form.value.phone) ? undefined : 'Enter a valid Bangladeshi mobile number'
})
</script>

<template>
  <div class="space-y-5">
    <AppField label="Full name" required>
      <AppInput v-model="form.name" placeholder="e.g. Rahim Uddin" autocomplete="name" />
    </AppField>

    <div class="grid gap-4 sm:grid-cols-2 sm:gap-3">
      <AppField label="Phone number" required :error="phoneError" hint="We'll call to confirm before shipping">
        <AppInput
          v-model="form.phone" type="tel" inputmode="numeric" autocomplete="tel"
          placeholder="01XXXXXXXXX" :error="!!phoneError"
        />
      </AppField>
      <AppField label="Email (optional)">
        <AppInput v-model="form.email" type="email" autocomplete="email" placeholder="you@example.com" />
      </AppField>
    </div>

    <div class="grid grid-cols-2 gap-3">
      <AppField label="Division" required>
        <select v-model="form.division" class="w-full bg-white border border-line-strong rounded-field px-4 py-3 text-paper outline-none focus:border-ink min-h-[54px]">
          <option value="" disabled>Select division</option>
          <option v-for="d in divisions" :key="d" :value="d">{{ d }}</option>
        </select>
      </AppField>
      <AppField label="District" required>
        <select v-model="form.district" :disabled="!form.division" class="w-full bg-white border border-line-strong rounded-field px-4 py-3 text-paper outline-none focus:border-ink min-h-[54px] disabled:opacity-50">
          <option value="" disabled>Select district</option>
          <option v-for="d in districts" :key="d" :value="d">{{ d }}</option>
        </select>
      </AppField>
    </div>

    <AppField label="Area or thana" required>
      <AppInput v-model="form.area" placeholder="e.g. Mirpur 10" autocomplete="address-level2" />
    </AppField>

    <AppField label="Street address" required>
      <textarea
        v-model="form.address" rows="2" placeholder="House, road, block…" autocomplete="street-address"
        class="w-full bg-white border border-line-strong rounded-field px-4 py-3 text-paper placeholder:text-mute/80 outline-none focus:border-ink"
      />
    </AppField>

    <AppField label="Landmark (optional)">
      <AppInput v-model="form.landmark" placeholder="e.g. Near City Bank" />
    </AppField>

    <AppField label="Order note (optional)">
      <textarea
        v-model="form.note" rows="2" placeholder="Anything we should know?"
        class="w-full bg-white border border-line-strong rounded-field px-4 py-3 text-paper placeholder:text-mute/80 outline-none focus:border-ink"
      />
    </AppField>
  </div>
</template>
