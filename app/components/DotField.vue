<script setup lang="ts">
// Faint dot grid that fills an empty area, with optional micro-text in its bottom-right corner (the slot).
// Decorative: the whole field, micro-text included, is hidden from screen readers.
// The dots are one small SVG pattern repeated across the area; `useId` gives each field its own pattern name.
const patternId = useId()
</script>

<template>
  <div class="relative" aria-hidden="true">
    <svg class="absolute inset-0 h-full w-full">
      <defs>
        <pattern :id="patternId" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#10243D" fill-opacity="0.35" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" :fill="`url(#${patternId})`" />
    </svg>
    <!-- bg-sky covers the dots behind the micro-text so it stays readable; the pages using this have a sky background. -->
    <div v-if="$slots.default" class="absolute bottom-0 right-0 bg-sky pl-3 pt-1.5 text-right font-mono text-[11px] leading-relaxed text-ink/70">
      <slot />
    </div>
  </div>
</template>
