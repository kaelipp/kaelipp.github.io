<script setup lang="ts">
// Closing bar at the end of a case page, across the page width: where to go after reading. A 2 px navy rule, then
// three links (previous case on the left, all four projects in the middle, next case on the right; from 768 px on one
// row, stacked below that), then the contact line. Each of the three links carries a small outlined key box with its
// glyph, like the button hints on a game's menu screen. The boxes are decoration, so screen readers skip them.
// /#projects jumps to the cards on the home page; /about#contact to the contact panel on About.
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
    <div class="flex pt-3 flex-col items-start gap-3 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-8">
      <NuxtLink :to="`/projects/${prev.slug}`" class="flex items-center gap-2 md:justify-self-start">
        <span class="key" aria-hidden="true">&lsaquo;</span>
        <span class="underline underline-offset-2">previous: {{ prev.title }}</span>
      </NuxtLink>
      <NuxtLink to="/#projects" class="flex items-center gap-2">
        <span class="key" aria-hidden="true"><span class="h-1.5 w-1.5 bg-ink" /></span>
        <span class="underline underline-offset-2">all four projects</span>
      </NuxtLink>
      <NuxtLink :to="`/projects/${next.slug}`" class="flex items-center gap-2 md:justify-self-end">
        <span class="underline underline-offset-2">next: {{ next.title }}</span>
        <span class="key" aria-hidden="true">&rsaquo;</span>
      </NuxtLink>
    </div>
    <p class="mt-3">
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
</style>
