<script setup lang="ts">
// Colour bands on the blue side of the home hero (letters from the user's drawing of 2026-12-05):
//   A  a light-blue band that comes down beside the orange stripe and bends left under the micro-text, with a thin
//      navy line inside its edge that ends in a dot, and its label "zn.a";
//   B  a navy bar under A, its end cut at 45 degrees, with a slit and three white chevrons pointing at the stripe;
//   an arrow of white dots low in the blue area (it replaces the old 3 x 6 dot grid of HeroDecor.vue).
// This layer sits under everything else in the hero (it comes first in index.vue), so the orange stripe covers A's
// right end and, on first view, the white cover fades away over it together with the sky.
// Shapes are worked out in hero-geometry.ts from the hero's measured layout (useHeroLayout.ts), in pixels; an <svg>
// without a viewBox counts in pixels, so the numbers go straight in.
// From 1280 px wide only (hidden xl:block), like the route tracks. Decoration only: hidden from screen readers.
const props = defineProps<{ intro?: boolean }>()

const root = useTemplateRef<HTMLElement>('root')
const layout = useHeroLayout(root)

const shapes = computed(() => {
  const L = layout.value
  if (!L) return null
  const a = bandA(L)
  return { a, b: bandB(L, a), dots: dotArrow(L) }
})

// On first view the bands are measured only once the page's script runs. If that is after the white cover has
// already faded (500 ms), they fade in over 200 ms instead of appearing in one jump.
const clock = useIntroClock()
const fadeLate = computed(() => props.intro && clock.late(500))
</script>

<template>
  <div ref="root" class="pointer-events-none absolute inset-0 hidden xl:block" :class="{ 'fade-late': fadeLate }" aria-hidden="true">
    <svg v-if="shapes" class="absolute inset-0 h-full w-full">
      <path data-band="A" :d="shapes.a.d" fill="#B9DDF4" />
      <path data-band="A" :d="shapes.a.inset" fill="none" stroke="#10243D" stroke-width="1" />
      <circle :cx="shapes.a.dot[0]" :cy="shapes.a.dot[1]" r="2.5" fill="#10243D" />
      <HeroBandLabel :label="shapes.a.label" color="#10243D" />

      <path v-for="(d, i) in shapes.b.pieces" :key="`b${i}`" data-band="B" :d="d" fill="#10243D" />
      <path
        v-for="(d, i) in shapes.b.chevrons"
        :key="`c${i}`"
        data-band="B"
        :d="d"
        fill="none"
        stroke="#FFFFFF"
        stroke-width="2.5"
      />

      <g fill="#FFFFFF" fill-opacity="0.6">
        <circle v-for="([x, y], i) in shapes.dots" :key="`d${i}`" :cx="x" :cy="y" r="2" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .fade-late {
    animation: fade-in 200ms var(--ease-out);
  }
}
@keyframes fade-in {
  from {
    opacity: 0;
  }
}
</style>
