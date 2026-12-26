<script setup lang="ts">
/**
 * A decant vial you fill by dragging. The liquid follows the finger and settles
 * on the nearest size that is really sold. Arrow keys work through the hidden slider.
 */
const props = defineProps<{ sizes: number[]; family: Family; name: string }>()
const model = defineModel<number>({ required: true })

const largest = computed(() => Math.max(...props.sizes))
const levelOf = (ml: number) => 0.1 + 0.8 * (ml / largest.value)

const glass = ref<HTMLElement>()
const held = ref<number | null>(null)
const level = computed(() => held.value ?? levelOf(props.sizes[model.value] ?? largest.value))

function follow(e: PointerEvent) {
  const box = glass.value!.getBoundingClientRect()
  const at = Math.min(0.94, Math.max(0.05, (box.bottom - e.clientY) / box.height))
  held.value = at
  let nearest = 0
  props.sizes.forEach((ml, i) => {
    if (Math.abs(levelOf(ml) - at) < Math.abs(levelOf(props.sizes[nearest]!) - at)) nearest = i
  })
  model.value = nearest
}
function grab(e: PointerEvent) {
  if (props.sizes.length < 2) return
  glass.value!.setPointerCapture(e.pointerId)
  follow(e)
}
</script>

<template>
  <div class="vial" :style="{ '--liquid': families[family].liquid }">
    <input
      v-model.number="model" type="range" min="0" :max="sizes.length - 1" step="1" class="peer sr-only"
      :aria-label="`Size of ${name}`" :aria-valuetext="`${sizes[model]} ml`" :disabled="sizes.length < 2"
    >
    <div class="cap" /><div class="neck" />
    <div
      ref="glass" class="glass peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-white"
      :class="sizes.length > 1 ? (held === null ? 'cursor-grab' : 'cursor-grabbing') : ''"
      @pointerdown="grab" @pointermove="held !== null && follow($event)" @pointerup="held = null" @pointercancel="held = null"
    >
      <div class="level" :class="held === null ? 'settle' : ''" :style="{ transform: `translateY(${(1 - level) * 100}%)` }">
        <div :key="`${name}${model}`" class="liquid" />
      </div>
      <span v-for="ml in sizes" :key="ml" class="mark" :style="{ bottom: `${levelOf(ml) * 100}%` }" />
      <div class="shine" />
    </div>
  </div>
</template>

<style scoped>
.vial { display: flex; flex-direction: column; align-items: center; aspect-ratio: 1 / 2.7; user-select: none; }
.cap { width: 58%; height: 13%; border-radius: 10px 10px 4px 4px; background: linear-gradient(to right, #0d0705, #54433a 28%, #1b100a 55%, #0d0705); }
.neck { width: 40%; height: 3%; background: linear-gradient(to right, #a98448, #f6deaa 35%, #a98448); }
.glass {
  position: relative; width: 100%; flex: 1; overflow: hidden; touch-action: none;
  border-radius: 14px 14px 50% 50% / 14px 14px 20% 20%;
  background: rgb(255 255 255 / 0.12);
  box-shadow: inset 0 0 0 2px rgb(255 255 255 / 0.45);
}
.level { position: absolute; inset: 0; }
.level.settle { transition: transform 700ms var(--ease-out-soft); }
/* Wider than the glass, so tilting it never shows an edge. */
.liquid {
  position: absolute; inset: 0 -40% -30%;
  transform-origin: 50% 0;
  background: linear-gradient(to right, color-mix(in srgb, var(--liquid), #000 28%) 22%, var(--liquid) 45%, color-mix(in srgb, var(--liquid), #fff 22%) 55%, color-mix(in srgb, var(--liquid), #000 22%) 80%);
  border-top: 3px solid color-mix(in srgb, var(--liquid), #fff 60%);
  animation: slosh 1100ms ease-out;
}
@keyframes slosh {
  15% { transform: rotate(7deg); }
  40% { transform: rotate(-4deg); }
  65% { transform: rotate(2deg); }
  85% { transform: rotate(-0.8deg); }
}
.mark { position: absolute; right: 0; width: 22%; height: 2px; background: rgb(255 255 255 / 0.7); }
.shine { position: absolute; inset: 4% auto 16% 13%; width: 9%; border-radius: 99px; background: rgb(255 255 255 / 0.35); }
</style>
