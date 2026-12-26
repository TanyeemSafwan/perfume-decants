<script setup lang="ts">
const props = defineProps<{ product: any }>()
const { formatMoney } = useMoney()
const addToBag = useAddToBag()

const sizes = computed(() => sizesOf(props.product))
const family = computed(() => scentFamily(props.product.notes))

const picking = ref(false)
const added = ref(0)
let timer: ReturnType<typeof setTimeout> | undefined
function add(v: any) {
  addToBag(props.product, v)
  added.value = v.sizeMl
  clearTimeout(timer)
  timer = setTimeout(() => { added.value = 0; picking.value = false }, 1300)
}
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <article class="group relative isolate flex aspect-[3/4] min-w-0 flex-col justify-end overflow-hidden rounded-card p-2 sm:p-2.5">
    <div class="absolute inset-0 -z-10">
      <PerfumeArt
        class="h-full [&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-out-soft motion-safe:group-hover:[&_img]:scale-[1.04]"
        :brand="product.brand" :name="product.name" :family="family" :photo="mainPhoto(product)"
      />
    </div>

    <div class="rounded-[18px] bg-white p-3 sm:p-3.5">
      <div class="flex items-end gap-2">
        <div class="min-w-0 grow">
          <p class="flex items-center gap-1.5 text-xs text-mute sm:text-sm">
            <span class="size-2 shrink-0 rounded-full" :style="{ backgroundColor: families[family].field }" />
            <span class="truncate">{{ product.brand }}</span>
          </p>
          <h3 class="mt-0.5 truncate font-semibold leading-snug sm:text-lg">
            <!-- The link covers the whole tile. -->
            <NuxtLink :to="`/perfumes/${product.slug}`" class="after:absolute after:inset-0 after:rounded-card">{{ product.name }}</NuxtLink>
          </h3>
          <p v-if="sizes.length" class="text-sm">From {{ formatMoney(Math.min(...sizes.map((v) => v.price))) }}</p>
          <p v-else class="text-sm text-mute">Sold out</p>
        </div>
        <button
          v-if="sizes.length" type="button" :aria-expanded="picking" :aria-label="picking ? 'Close sizes' : `Choose a size of ${product.name}`"
          class="press relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full" :class="picking ? 'bg-surface' : 'bg-juice hover:bg-ink hover:text-white'"
          @click="picking = !picking"
        >
          <Icon name="lucide:plus" class="size-5 transition-transform duration-200 ease-out-soft" :class="picking ? 'rotate-45' : ''" />
        </button>
      </div>
      <div v-if="picking" class="enter relative z-10 mt-3 grid grid-cols-2 gap-1.5" role="group" :aria-label="`Sizes of ${product.name}`">
        <button
          v-for="v in sizes" :key="v.id" type="button" class="press min-h-[44px] rounded-full px-2 text-sm leading-tight"
          :class="added === v.sizeMl ? 'bg-ink text-white' : 'bg-surface hover:bg-juice'" @click="add(v)"
        >
          <template v-if="added === v.sizeMl">Added</template>
          <template v-else><span class="font-semibold">{{ v.sizeMl }} ml</span> <span class="whitespace-nowrap">{{ formatMoney(v.price) }}</span></template>
        </button>
      </div>
    </div>
  </article>
</template>
