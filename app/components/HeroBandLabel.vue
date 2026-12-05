<script setup lang="ts">
// A band's small label in the home hero: a 7 px square and a short word in 9 px monospace, 4 px apart, with an
// optional second line under it. Drawn inside the band layers' SVG; x, y = the square's top-left corner, in px.
// data-label lets the page checks find it (no band edge may cross a label).
import type { Label } from '~/utils/hero-geometry'

defineProps<{ label: Label; color: string }>()
</script>

<template>
  <g data-label :fill="color" class="font-mono text-[9px]">
    <rect :x="label.x" :y="label.y" width="7" height="7" />
    <!-- dominant-baseline central: the text's middle sits on y, here the middle of the square. -->
    <text :x="label.x + 11" :y="label.y + 3.5" dominant-baseline="central">{{ label.text }}</text>
    <text v-if="label.second" :x="label.x + 11" :y="label.y + 15.5" dominant-baseline="central">{{ label.second }}</text>
  </g>
</template>
