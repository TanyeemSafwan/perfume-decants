<script setup lang="ts">
const props = withDefaults(defineProps<{
  brand?: string
  name?: string
  ml?: number
  liquid: string
  fill?: number
  label?: boolean
}>(), { brand: '', name: '', ml: undefined, fill: 0.72, label: true })

const clip = useId()

// SVG text doesn't wrap, so break the name into short lines for the narrow label.
const lines = computed(() => {
  const out: string[] = []
  for (const word of props.name.split(' ')) {
    const last = out[out.length - 1]
    if (last !== undefined && `${last} ${word}`.length <= 9) out[out.length - 1] = `${last} ${word}`
    else out.push(word)
  }
  return out.slice(0, 4)
})
</script>

<template>
  <svg viewBox="34 4 92 344" role="img" :aria-label="`${brand} ${name} decant vial`.trim()">
    <defs>
      <clipPath :id="clip">
        <path d="M50 96h60q12 0 12 12v218q0 18-18 18H56q-18 0-18-18V108q0-12 12-12Z" />
      </clipPath>
    </defs>
    <rect x="72" y="6" width="16" height="18" rx="3" fill="#0d0d0c" />
    <rect x="56" y="20" width="48" height="64" rx="5" fill="#161514" />
    <rect x="63" y="24" width="5" height="56" rx="2.5" fill="#fff" opacity=".16" />
    <rect x="61" y="84" width="38" height="13" fill="#cfccc4" />
    <path d="M50 96h60q12 0 12 12v218q0 18-18 18H56q-18 0-18-18V108q0-12 12-12Z" fill="#fff" fill-opacity=".14" />
    <g :clip-path="`url(#${clip})`">
      <rect x="38" y="104" width="84" height="240" :fill="liquid" class="liquid" :style="{ transform: `scaleY(${fill})` }" />
    </g>
    <path d="M50 96h60q12 0 12 12v218q0 18-18 18H56q-18 0-18-18V108q0-12 12-12Z" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="1.5" />
    <rect x="44" y="108" width="6" height="222" rx="3" fill="#fff" opacity=".35" />
    <g v-if="label">
      <rect x="38" y="226" width="84" height="96" fill="#fbfaf6" />
      <text x="80" y="240" text-anchor="middle" font-size="7.5" fill="#66645f">{{ brand }}</text>
      <text class="font-display" text-anchor="middle" font-size="13.5" font-weight="700" fill="#141312">
        <tspan v-for="(line, i) in lines" :key="i" x="80" :y="258 + i * 14">{{ line }}</tspan>
      </text>
      <line x1="48" x2="112" y1="304" y2="304" stroke="#141312" stroke-width=".8" />
      <text x="80" y="316" text-anchor="middle" font-size="8.5" fill="#141312">{{ ml ? `${ml} ml decant` : 'decant' }}</text>
    </g>
  </svg>
</template>

<style scoped>
.liquid {
  transform-box: fill-box;
  transform-origin: bottom;
  transition: transform 500ms cubic-bezier(.3,.7,.2,1), fill 300ms;
}
</style>
