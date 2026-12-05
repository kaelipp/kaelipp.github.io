<script setup lang="ts">
// Title bar at the top of a case page (replaces the navy band PageBand.vue there; About keeps PageBand).
// A night-navy bar across the page with one 45-degree cut at its right end, and a short end piece in the case's
// route colour after a thin gap (the "slit", like band B on the home page). Inside: the case number in the route
// colour, the title (the page's only h1) with the card's plain line under it, and the case selector: a light-blue
// tab with the previous and next arrows around "case NN / 04" (like the "team 1/8" tab on a team-select screen).
//
// The shapes are CSS clip-paths on two background boxes, so they are right from the first paint (no measuring).
// --cut is the height of the cut: from 1280 px wide the bar is one row, exactly 104 px tall, and the cut runs its full
// height; below that the bar wraps onto more rows and the cut stays a 40 px corner, so the text keeps its room.
defineProps<{
  number: string
  color: string
  title: string
  summary: string
  prev: { slug: string; title: string }
  next: { slug: string; title: string }
  total: string
}>()
</script>

<template>
  <section aria-labelledby="case-title" class="relative text-[#E6F2FB] [--cut:40px] xl:[--cut:104px]">
    <!-- Bar body: ends 58 px before the page's right edge (32 px margin + 18 px end piece + 8 px gap), cut at the top right. -->
    <div class="bar-body absolute inset-y-0 left-0 right-[58px] bg-night" aria-hidden="true" />
    <!-- End piece: an 18 px strip that follows the cut, then runs straight down. -->
    <div data-bar="end" class="bar-end absolute inset-y-0 right-8" :style="{ background: color }" aria-hidden="true" />

    <!-- Content. Right padding keeps it clear of the cut and the end piece. -->
    <div class="relative flex flex-wrap items-end gap-x-8 gap-y-4 py-6 pl-8 pr-[82px] xl:h-[104px] xl:flex-nowrap xl:items-center xl:py-0 xl:pr-[150px]">
      <!-- On phones the number takes its own row, so the title keeps the full width. -->
      <span class="basis-full font-display text-5xl leading-none sm:basis-auto md:text-6xl" :style="{ color }" aria-hidden="true">{{ number }}</span>
      <div class="min-w-0 flex-1">
        <h1 id="case-title" class="font-display text-2xl font-normal leading-tight text-white md:text-3xl">{{ title }}</h1>
        <p class="mt-1.5 max-w-prose text-sm text-chip">{{ summary }}</p>
      </div>
      <!-- Selector: the arrows are 32 x 32 px, easy to tap. The small triangle in front is decoration. -->
      <nav aria-label="Other projects" class="flex w-full items-center gap-2 xl:w-auto">
        <span class="h-0 w-0 border-y-[5px] border-l-[7px] border-y-transparent border-l-chip" aria-hidden="true" />
        <div class="flex items-center bg-chip font-mono text-xs text-ink">
          <NuxtLink :to="`/projects/${prev.slug}`" :aria-label="`Previous project: ${prev.title}`" class="sel">&lsaquo;</NuxtLink>
          <span class="px-1.5">case {{ number }} / {{ total }}</span>
          <NuxtLink :to="`/projects/${next.slug}`" :aria-label="`Next project: ${next.title}`" class="sel">&rsaquo;</NuxtLink>
        </div>
      </nav>
    </div>
  </section>
</template>

<style scoped>
/* Body: a rectangle with its top-right corner cut off at 45 degrees (--cut across and --cut down). */
.bar-body {
  clip-path: polygon(0 0, calc(100% - var(--cut)) 0, 100% var(--cut), 100% 100%, 0 100%);
}
/*
  End piece: its box is --cut + 18 px wide. Its left edge runs from the top-left corner down at 45 degrees to
  (--cut, --cut), parallel to the body's cut and 8 px to the right of it, then straight down; the strip is 18 px wide.
*/
.bar-end {
  width: calc(var(--cut) + 18px);
  clip-path: polygon(0 0, 18px 0, 100% var(--cut), 100% 100%, var(--cut) 100%, var(--cut) var(--cut));
}
/* Arrow buttons in the tab: 32 x 32 px with the arrow centred; white on hover and keyboard focus. */
.sel {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  font-size: 16px;
  line-height: 1;
}
.sel:hover,
.sel:focus-visible {
  background: #fff;
}
</style>
