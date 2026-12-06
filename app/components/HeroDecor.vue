<script setup lang="ts">
// `intro`: during the load sequence the orange stripe and the white area behind it sweep in from the right.
// Its start and length come from the page as CSS variables (--sweep-at, --sweep-ms), so all timing stays in index.vue.
defineProps<{ intro?: boolean }>()
</script>

<template>
  <!-- Purely decorative layer: hidden from screen readers, sits behind the text (z-0). -->
  <svg
    class="pointer-events-none absolute inset-0 h-full w-full"
    viewBox="0 0 1000 600"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <!-- White area, orange stripe and thin white line move together during the sweep. -->
    <g :class="{ sweep: intro }">
      <polygon points="640,0 1000,0 1000,600 380,600" fill="#FFFFFF" />
      <polygon points="610,0 650,0 390,600 350,600" fill="#FF7A2F" />
      <polygon points="662,0 672,0 412,600 402,600" fill="#FFFFFF" />
    </g>
    <!-- Small white dot grid. From 1280 px wide it is replaced by an arrow of dots, drawn with the colour bands
         (HeroBandsBlue.vue), so it shows on narrower windows only (xl:hidden). -->
    <g class="xl:hidden" fill="#FFFFFF" opacity="0.6">
      <template v-for="row in 3" :key="row">
        <circle v-for="col in 6" :key="col" :cx="40 + col * 18" :cy="500 + row * 16" r="1.8" />
      </template>
    </g>
  </svg>
</template>

<style scoped>
/*
  Sweep: the group starts 700 units to the right (past the right edge of the 1000-unit-wide drawing, so out of view)
  and slides to its place, slowing down at the end (the site's one curve, --ease-out in main.css). `backwards` keeps it
  out of view while it waits for its start time.
  In an SVG, a CSS length in px is one unit of the drawing, so 700px here means 700 of the 1000 units, at any width.
*/
@media (prefers-reduced-motion: no-preference) {
  .sweep {
    animation: sweep var(--sweep-ms, 600ms) var(--ease-out) var(--sweep-at, 500ms) backwards;
  }
}
@keyframes sweep {
  from {
    transform: translateX(700px);
  }
}
</style>
