<script setup lang="ts">
// One label in a case drawing: a navy dot on the part it names, a thin navy leader line from the dot, and the label
// text (monospace) at x, y. Same idea as the callout on the home page's globe. Coordinates are in the drawing's own
// 480 x 320 units.
//
// Text size: 16 units, so 16 px when the drawing is shown at its own 480 px width. On tall windows the drawing grows to
// up to 700 px (CasePanel.vue), and 11 units keeps the printed size near 16 px (11 x 700 / 480 = 16).
// x is where the text starts; with anchor "end", x is where it ends instead, so the end stays put at either size.
// Without dot and end, only the text is drawn (for a name that sits right on its part, such as a form field's name).
withDefaults(defineProps<{ text: string; x: number; y: number; dot?: [number, number]; end?: [number, number]; anchor?: 'start' | 'end' }>(), {
  anchor: 'start',
})
</script>

<template>
  <g>
    <template v-if="dot && end">
      <path :d="`M${dot[0]} ${dot[1]} L${end[0]} ${end[1]}`" stroke="#10243D" stroke-width="1" />
      <circle :cx="dot[0]" :cy="dot[1]" r="2.5" fill="#10243D" />
    </template>
    <text data-label :x="x" :y="y" :text-anchor="anchor" class="font-mono text-[16px] tall:text-[11px]" fill="#10243D">{{ text }}</text>
  </g>
</template>
