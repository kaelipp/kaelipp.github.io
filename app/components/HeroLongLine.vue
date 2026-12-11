<script setup lang="ts">
// The long line in band F, under the route plate (home hero). It replaces the old "scroll / route areas" cue from
// 1280 px wide. A rule with a thick first part, a thin rest with ticks under it, and an orange marker that travels
// along it and back (24 s each way); the number above the right end is the marker's position, 0.00 to 1.00.
// "[ route areas ]" above the start names the section below; "scroll" with the bobbing chevron sits under the start.
// With motion off the marker stays in the middle (0.50). Drawn inside the white band layer's SVG (HeroBandsWhite.vue),
// in its pixels; the positions come from longLine() in hero-geometry.ts. Decoration only.
import type { LongLine } from '~/utils/hero-geometry'

const props = defineProps<{
  line: LongLine
  at?: string // first view only: how long the line stays hidden (a CSS time), so it appears after the plate
}>()

// The marker's place, 0 to 1, 24 s each way (useLongLineMarker.ts, shared with the case pages' line).
const pos = useLongLineMarker(24000)

const f = (n: number) => n.toFixed(1)
const markerX = computed(() => props.line.x0 + pos.value * (props.line.x1 - props.line.x0))
</script>

<template>
  <g :class="{ late: at }" :style="at ? { '--at': at } : undefined" class="font-mono text-[9px]">
    <path :d="`M ${f(line.x0)} ${f(line.y)} H ${f(line.thickEnd)}`" stroke="#FFFFFF" stroke-width="4" />
    <path :d="`M ${f(line.thickEnd)} ${f(line.y)} H ${f(line.x1)}`" stroke="#FFFFFF" stroke-width="1" />
    <path :d="line.ticks" stroke="#FFFFFF" stroke-width="1" />
    <!-- text-after-edge: the text's bottom sits on y; text-before-edge: its top does. -->
    <text data-long-text="label" :x="line.x0" :y="line.y - 8" dominant-baseline="text-after-edge" fill="#FFFFFF">[ route areas ]</text>
    <text data-long-text="num" :x="line.x1" :y="line.y - 8" dominant-baseline="text-after-edge" text-anchor="end" fill="#FFFFFF">
      {{ pos.toFixed(2) }}
    </text>
    <!-- Marker: a small orange wedge pointing down at the rule. -->
    <path :transform="`translate(${f(markerX)} ${f(line.y - 2)})`" d="M -5 -6 H 5 L 0 0 Z" fill="#FF7A2F" />
    <text data-long-text="scroll" :x="line.x0" :y="line.y + 6" dominant-baseline="text-before-edge" fill="#B9DDF4">scroll</text>
    <path
      class="cue"
      :d="`M ${f(line.x0 + 44)} ${f(line.y + 9)} l 3 3 l 3 -3`"
      fill="none"
      stroke="#B9DDF4"
      stroke-width="1.5"
    />
  </g>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  /* Hidden until its time (--at), then on in one hard cut, like the plate's side label. */
  .late {
    animation: hidden-until var(--at, 0ms) step-end;
  }
  /* The chevron bobs down and back, 3 px, every 1.6 s (the same as the old scroll cue). */
  .cue {
    animation: bob 1.6s ease-in-out infinite;
  }
}
@keyframes hidden-until {
  from,
  to {
    opacity: 0;
  }
}
@keyframes bob {
  50% {
    translate: 0 3px;
  }
}
</style>
