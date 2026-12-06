<script setup lang="ts">
// Closing bar at the end of a case page, across the page width: where to go after reading. A 2 px navy rule, then
// three links (previous case on the left, all four projects in the middle, next case on the right; from 768 px on one
// row, stacked below that), then the contact line. Each of the three links carries a small outlined key box with its
// glyph, like the button hints on a game's menu screen. The boxes are decoration, so screen readers skip them.
// /#projects jumps to the cards on the home page; /about#contact to the contact panel on About.
//
// Between two cases (utils/case-slide.ts) the rule stays put; the link row and the contact line (data-slide="1") slide
// with the text column. The previous and next links leave a note before the router moves: which way to slide, and
// that keyboard focus goes to the start of the page, since the page goes back to the top and these links end up far
// below.
// Link looks: on hover and keyboard focus the key box turns navy with a white glyph (the middle key's small square
// turns white) and the underline gets thicker, 2 px (a hard cut). Pressed, the key box moves the way the link goes:
// 3 px left (previous), 2 px down (all projects), 3 px right (next), over 80 ms; none with motion off or "reduce motion".
import { noteSlide } from '~/utils/case-slide'

defineProps<{ prev: { slug: string; title: string }; next: { slug: string; title: string } }>()
</script>

<template>
  <nav aria-label="After this case" class="font-mono text-xs text-ink">
    <!-- The rule. From 1280 px the case page's band (CaseBand.vue) runs along here instead, so the rule hides. -->
    <div data-close-rule class="h-0.5 bg-ink xl:hidden" aria-hidden="true" />
    <!--
      From 768 px: three columns, the outer two equal, so the middle link sits in the exact centre.
      pt-3 (padding, not margin): when the rule is hidden this row comes first, and a first child's top margin would
      pass through the bar's top edge and move the whole bar down 12 px; padding stays inside.
    -->
    <div data-slide="1" class="flex pt-3 flex-col items-start gap-3 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-8">
      <NuxtLink :to="`/projects/${prev.slug}`" class="close-link press-left flex items-center gap-2 md:justify-self-start" @click="noteSlide(-1, 'start', prev.slug)">
        <span class="key" aria-hidden="true">&lsaquo;</span>
        <span class="underline underline-offset-2">previous: {{ prev.title }}</span>
      </NuxtLink>
      <NuxtLink to="/#projects" class="close-link press-down flex items-center gap-2">
        <span class="key" aria-hidden="true"><span class="h-1.5 w-1.5 bg-ink" /></span>
        <span class="underline underline-offset-2">all four projects</span>
      </NuxtLink>
      <NuxtLink :to="`/projects/${next.slug}`" class="close-link press-right flex items-center gap-2 md:justify-self-end" @click="noteSlide(1, 'start', next.slug)">
        <span class="underline underline-offset-2">next: {{ next.title }}</span>
        <span class="key" aria-hidden="true">&rsaquo;</span>
      </NuxtLink>
    </div>
    <p data-slide="1" class="mt-3">
      contact:
      <NuxtLink to="/about#contact" class="underline underline-offset-2">email, GitHub, LinkedIn on the about page</NuxtLink>
    </p>
  </nav>
</template>

<style scoped>
/* Key box: a 16 px square with a navy outline and the glyph in the middle. */
.key {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: 1px solid #10243d;
  font-size: 12px;
  line-height: 1;
}
/* Hover looks only where the device has a real pointer (a tap would leave them stuck); the same on keyboard focus. */
@media (hover: hover) {
  .close-link:hover .key {
    background: #10243d;
    color: #fff;
  }
  .close-link:hover .key > span {
    background: #fff;
  }
  .close-link:hover .underline {
    text-decoration-thickness: 2px;
  }
}
.close-link:focus-visible .key {
  background: #10243d;
  color: #fff;
}
.close-link:focus-visible .key > span {
  background: #fff;
}
.close-link:focus-visible .underline {
  text-decoration-thickness: 2px;
}
.press-left:active .key {
  transform: translateX(-3px);
}
.press-down:active .key {
  transform: translateY(2px);
}
.press-right:active .key {
  transform: translateX(3px);
}
@media (prefers-reduced-motion: no-preference) {
  .key {
    transition: transform 80ms cubic-bezier(0, 0, 0.2, 1);
  }
}
</style>
