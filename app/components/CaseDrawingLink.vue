<script setup lang="ts">
// A connecting line in a case drawing (white, 2.5 units) drawn over a wider band of the panel's sky blue. The band
// cannot be seen on the sky field; where the line crosses one of the panel's white or orange stripes it cuts a sky
// channel through the stripe, so the white line stays visible there (the same idea as the edging on roads in a map).
// d is the line's course in the drawing's 480 x 320 units; band is the band's width; dashed marks a link with no cable.
withDefaults(defineProps<{ d: string; band?: number; dashed?: boolean }>(), { band: 16, dashed: false })
</script>

<template>
  <g data-link>
    <path :d="d" stroke="#66B1E0" :stroke-width="band" />
    <path :d="d" stroke="#FFFFFF" stroke-width="2.5" :stroke-dasharray="dashed ? '7 5' : undefined" />
  </g>
</template>
