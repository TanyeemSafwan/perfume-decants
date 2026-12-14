<script setup lang="ts">
/**
 * The centrepiece of the admin product editor: a simple add-a-row table for
 * a product's decant sizes. This is what lets one perfume be sold as
 * 1/3/5ml while another is 2/4ml only — each row is independent, with its
 * own price, optional compare-at price, stock, availability, and a default flag.
 */
const variants = defineModel<any[]>({ required: true })
const { formatMoney } = useMoney()

const PRESETS = [1, 2, 3, 5, 10]

function addVariant(sizeMl?: number) {
  variants.value = [
    ...variants.value,
    {
      id: `v${Date.now()}`,
      sizeMl: sizeMl ?? 1,
      price: 0,
      compareAtPrice: null,
      stockUnits: null,
      isAvailable: true,
      isDefault: variants.value.length === 0,
    },
  ]
}

function removeVariant(id: string) {
  variants.value = variants.value.filter((v) => v.id !== id)
}

function setDefault(id: string) {
  variants.value = variants.value.map((v) => ({ ...v, isDefault: v.id === id }))
}

function priceTaka(v: any) {
  return v.price ? v.price / 100 : ''
}
function setPriceTaka(v: any, value: string) {
  v.price = Math.round(Number(value) * 100) || 0
}
function compareTaka(v: any) {
  return v.compareAtPrice ? v.compareAtPrice / 100 : ''
}
function setCompareTaka(v: any, value: string) {
  v.compareAtPrice = value ? Math.round(Number(value) * 100) : null
}
</script>

<template>
  <div>
    <div class="flex gap-1.5 mb-3">
      <span class="text-xs text-mute self-center mr-1">Quick add:</span>
      <button v-for="p in PRESETS" :key="p" type="button" class="border border-line-strong px-2 py-1 text-xs text-mute hover:border-gold hover:text-gold" @click="addVariant(p)">
        {{ p }}ml
      </button>
    </div>

    <div class="border border-line overflow-x-auto">
      <table class="w-full text-sm min-w-[640px]">
        <thead>
          <tr class="border-b border-line text-left text-xs text-mute-strong">
            <th class="p-2 w-20">Size (ml)</th>
            <th class="p-2">Price (৳)</th>
            <th class="p-2">Compare-at (৳)</th>
            <th class="p-2 w-24">Stock Units</th>
            <th class="p-2 w-20">Available</th>
            <th class="p-2 w-20">Default</th>
            <th class="p-2 w-10" />
          </tr>
        </thead>
        <tbody>
          <tr v-for="v in variants" :key="v.id" class="border-b border-line/60">
            <td class="p-2">
              <input v-model.number="v.sizeMl" type="number" min="0.5" step="0.5" class="w-16 bg-bg border border-line px-2 py-1.5 text-paper outline-none focus:border-gold">
            </td>
            <td class="p-2">
              <input :value="priceTaka(v)" type="number" min="0" step="1" class="w-24 bg-bg border border-line px-2 py-1.5 text-paper outline-none focus:border-gold" @input="setPriceTaka(v, ($event.target as HTMLInputElement).value)">
            </td>
            <td class="p-2">
              <input :value="compareTaka(v)" type="number" min="0" step="1" placeholder="—" class="w-24 bg-bg border border-line px-2 py-1.5 text-paper outline-none focus:border-gold" @input="setCompareTaka(v, ($event.target as HTMLInputElement).value)">
            </td>
            <td class="p-2">
              <input v-model.number="v.stockUnits" type="number" min="0" placeholder="∞" class="w-20 bg-bg border border-line px-2 py-1.5 text-paper outline-none focus:border-gold">
            </td>
            <td class="p-2 text-center">
              <input v-model="v.isAvailable" type="checkbox" class="size-4">
            </td>
            <td class="p-2 text-center">
              <input type="radio" :checked="v.isDefault" class="size-4" @change="setDefault(v.id)">
            </td>
            <td class="p-2">
              <button type="button" aria-label="Remove size" class="text-mute hover:text-danger" @click="removeVariant(v.id)">
                <Icon name="lucide:trash-2" class="size-4" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <button type="button" class="mt-2 text-xs text-gold flex items-center gap-1" @click="addVariant()">
      <Icon name="lucide:plus" class="size-3.5" /> Add custom size
    </button>

    <p v-if="variants.length === 0" class="text-xs text-danger mt-2">At least one size is required.</p>
  </div>
</template>
