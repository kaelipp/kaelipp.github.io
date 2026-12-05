<script setup lang="ts">
// Dial around the wire globe on the home page: a row of short ticks just outside the globe's outer ring, and an
// orange pointer that shows the globe's turning angle (the same number as "obj.01 rot" in the micro-text).
// Only the top-right quarter of the globe is on screen, so the dial covers that part only: one full turn of the
// globe (0 to 360 degrees) is spread over the arc from 38 degrees right of straight up to 6 degrees above flat.
// Ticks: one per 6 degrees of turn (61 with both ends), every fifth one (each 30 degrees) longer.
// Placed at the globe's centre, at the globe's size (--globe-w, set in index.vue). The tick drawing uses the globe's
// own units (1 ball radius = 100, outer ring at most 142 from the centre), so it grows and shrinks with the globe;
// the pointer is a fixed 8 x 6 px. Decoration only: hidden from screen readers, never catches clicks.
const degrees = useState<number>('globe-deg', () => 35)

const FROM = -52 // screen angle of 0 degrees of turn: 0 points right, negative angles point up
const TO = -6 // screen angle of 360 degrees of turn
const R_IN = 146 // ticks start just outside the outer ring (142)
const R_SHORT = 148
const R_LONG = 151
const R_POINTER = 154 // the pointer sits just beyond the long ticks
const HALF = 148 // half the globe drawing's width, in its units (WireframeObject.vue: 142 + 6, rounded up)
const RAD = Math.PI / 180

const screenAngle = (turn: number) => FROM + (turn / 360) * (TO - FROM)
const ticks = Array.from({ length: 61 }, (_, i) => {
  const a = screenAngle(i * 6) * RAD
  const r = i % 5 === 0 ? R_LONG : R_SHORT
  const f = (n: number) => n.toFixed(2)
  return { x1: f(R_IN * Math.cos(a)), y1: f(R_IN * Math.sin(a)), x2: f(r * Math.cos(a)), y2: f(r * Math.sin(a)) }
})

// Pointer: placed as a share of the globe's width (calc with --globe-w), turned so its tip points at the centre.
const pointer = computed(() => {
  const deg = screenAngle(degrees.value)
  const share = (n: number) => ((n * R_POINTER) / (HALF * 2)).toFixed(4)
  return {
    left: `calc(var(--globe-w) * ${share(Math.cos(deg * RAD))})`,
    top: `calc(var(--globe-w) * ${share(Math.sin(deg * RAD))})`,
    transform: `translate(-50%, -50%) rotate(${deg.toFixed(2)}deg)`,
  }
})
</script>

<template>
  <div data-hero="dial" class="pointer-events-none absolute left-0 top-0" aria-hidden="true">
    <svg
      :viewBox="`${-HALF} ${-HALF} ${HALF * 2} ${HALF * 2}`"
      class="absolute left-0 top-0 w-[var(--globe-w)] max-w-none -translate-x-1/2 -translate-y-1/2 overflow-visible"
    >
      <line
        v-for="(t, i) in ticks"
        :key="i"
        class="tick"
        v-bind="t"
        stroke="#10243D"
        stroke-width="1"
        vector-effect="non-scaling-stroke"
      />
    </svg>
    <span class="pointer absolute" :style="pointer" />
  </div>
</template>

<style scoped>
/* A small orange wedge with its tip on the left; turned by the pointer's angle, the tip faces the globe's centre. */
.pointer {
  width: 8px;
  height: 6px;
  background: #ff7a2f;
  clip-path: polygon(0 50%, 100% 0, 100% 100%);
}
</style>
