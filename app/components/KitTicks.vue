<script setup lang="ts">
// L-shaped corner ticks around the nearest parent that has `relative` (the parent must be positioned).
// Each tick is a small box with only two of its borders drawn, so it keeps its exact size at any screen width
// (the home page's SVG brackets stretch instead).
// offset: distance from the parent's edges in px; negative puts the ticks outside the parent, positive inside.
const props = withDefaults(
  defineProps<{ size?: number; offset?: number; weight?: number; corners?: 'all' | 'top' }>(),
  { size: 10, offset: -12, weight: 1.5, corners: 'all' },
)

const ticks = computed(() => {
  const all = [
    { y: 'top', x: 'left' },
    { y: 'top', x: 'right' },
    { y: 'bottom', x: 'left' },
    { y: 'bottom', x: 'right' },
  ] as const
  return all
    .filter((c) => props.corners === 'all' || c.y === 'top')
    .map((c) => ({
      key: `${c.y}-${c.x}`,
      style: {
        width: `${props.size}px`,
        height: `${props.size}px`,
        [c.y]: `${props.offset}px`,
        [c.x]: `${props.offset}px`,
        // Draw only the two outer edges of the corner, e.g. top + left for the top-left tick.
        [`border-${c.y}-width`]: `${props.weight}px`,
        [`border-${c.x}-width`]: `${props.weight}px`,
      },
    }))
})
</script>

<template>
  <span v-for="t in ticks" :key="t.key" class="pointer-events-none absolute border-ink" :style="t.style" aria-hidden="true" />
</template>
