<script setup lang="ts">
// Split-rings emblem: a thick outer ring cut into four segments (one in the page's colour), an inner ring of short
// ticks, and a small diamond in the middle. The two rings turn slowly in opposite directions.
// Flat shapes only; decoration, so hidden from screen readers. Motion is off when the visitor asks for reduced motion.
const props = withDefaults(defineProps<{ color: string; ink?: string }>(), { ink: '#10243D' })

// A dashed circle: `stroke-dasharray` is "dash length, gap length", repeated along the circle's outline.
// The outline of a circle is 2 * pi * r long, so dividing it by the number of pieces gives one dash plus one gap.
const OUTER_R = 44
const OUTER_GAP = 11
const outerLen = 2 * Math.PI * OUTER_R
const segment = outerLen / 4 - OUTER_GAP // four segments, each followed by a gap
const outerDash = `${segment} ${OUTER_GAP}`
// The coloured segment: one dash, then a gap covering the rest of the circle, moved along by one segment and gap.
const colorDash = `${segment} ${outerLen - segment}`
const colorOffset = -(segment + OUTER_GAP)

const INNER_R = 28
const TICKS = 22
const tickPeriod = (2 * Math.PI * INNER_R) / TICKS // exactly 22 ticks, so the last one is not cut short
const innerDash = `3 ${tickPeriod - 3}`
</script>

<template>
  <svg viewBox="-60 -60 120 120" aria-hidden="true" focusable="false" class="pointer-events-none">
    <!-- Outer ring, turning clockwise -->
    <g class="turn turn--cw">
      <circle :r="OUTER_R" fill="none" :stroke="props.ink" stroke-width="9" :stroke-dasharray="outerDash" />
      <circle :r="OUTER_R" fill="none" :stroke="props.color" stroke-width="9" :stroke-dasharray="colorDash" :stroke-dashoffset="colorOffset" />
    </g>
    <!-- Inner ring of ticks, turning the other way -->
    <g class="turn turn--ccw">
      <circle :r="INNER_R" fill="none" :stroke="props.ink" stroke-width="5" :stroke-dasharray="innerDash" />
    </g>
    <!-- Centre diamond: a square turned 45 degrees -->
    <rect x="-6" y="-6" width="12" height="12" :fill="props.ink" transform="rotate(45)" />
  </svg>
</template>

<style scoped>
/* Turn each ring around the centre of the drawing. The viewBox is centred on (0, 0),
   so the turning point is 0 0 measured in the drawing's own units (transform-box: view-box). */
.turn {
  transform-box: view-box;
  transform-origin: 0 0;
}
@media (prefers-reduced-motion: no-preference) {
  .turn--cw {
    animation: turn 40s linear infinite;
  }
  .turn--ccw {
    animation: turn 60s linear infinite reverse;
  }
}
@keyframes turn {
  to {
    transform: rotate(360deg);
  }
}
</style>
