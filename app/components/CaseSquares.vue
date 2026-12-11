<script setup lang="ts">
// Case squares: one small square per case page, in the case's route colour, numbered 01 to 04, each a link.
// The current case's square is larger (30 px) with a navy outline; the others are 24 px, the minimum target size in
// WCAG 2.2 (2.5.8). Idea from the page dots at the top right of a game's team-select screen.
// NuxtLink marks the link of the page you are on with aria-current="page" by itself, so screen readers hear "current page".
//
// Hover and keyboard focus on another case's square: it grows to 115 % and shows a 1.5 px navy ring inside its edge;
// pressed, it shrinks to 95 %. The ring appears in one step; only the size changes over 80 ms, and not at all with
// motion off or "reduce motion". The current square has no hover look: clicking it changes nothing.
// introAt: during a case page's entrance, when the row of squares fades in, in ms (main.css, p-fade, 200 ms).
import { projects } from '~/data/projects'

defineProps<{ current: string; introAt?: number }>()

const cases = projects.filter((p) => p.study)
</script>

<template>
  <nav
    aria-label="Projects"
    class="flex items-center gap-1.5"
    :class="{ 'p-fade': introAt !== undefined }"
    :style="introAt !== undefined ? { '--at': `${introAt}ms`, '--dur': '200ms' } : undefined"
  >
    <NuxtLink
      v-for="p in cases"
      :key="p.slug"
      :to="`/projects/${p.slug}`"
      class="sq relative flex items-center justify-center font-mono text-[10px] leading-none text-ink"
      :class="p.code === current ? 'h-[30px] w-[30px] border-2 border-ink' : 'h-6 w-6'"
      :style="{ background: p.color }"
    >
      {{ p.code }}
      <!-- The title is read out after the number; it is not shown (the square is too small for it). -->
      <span class="sr-only">{{ p.title }}</span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
/* The ring: a layer over the square with a navy line drawn inside its edge; hidden until hover or focus. */
.sq::after {
  content: '';
  position: absolute;
  inset: 0;
  box-shadow: inset 0 0 0 1.5px #10243d;
  opacity: 0;
  pointer-events: none;
}
/* Hover only where the device has a real pointer: on touch screens a tap would leave the look stuck on. */
@media (hover: hover) {
  .sq:not([aria-current]):hover {
    transform: scale(1.15);
  }
  .sq:not([aria-current]):hover::after {
    opacity: 1;
  }
}
.sq:not([aria-current]):focus-visible {
  transform: scale(1.15);
}
.sq:not([aria-current]):focus-visible::after {
  opacity: 1;
}
/* Pressed: after the hover rules, so it wins while the button is held. */
.sq:not([aria-current]):active {
  transform: scale(0.95);
}
@media (prefers-reduced-motion: no-preference) {
  .sq {
    transition: transform 80ms cubic-bezier(0, 0, 0.2, 1);
  }
}
</style>
