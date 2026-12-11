<script setup lang="ts">
// Title bar at the top of a case page (it replaced the navy band PageBand.vue, deleted on 2026-12-05).
// A night-navy bar across the page with one 45-degree cut at its right end, and a short end piece in the case's
// route colour after a thin gap (the "slit", like band B on the home page). Inside: the case number in the route
// colour, the title (the page's only h1) with the card's plain line under it, and the case selector: a light-blue
// tab with the previous and next arrows around "case NN / 04" (like the "team 1/8" tab on a team-select screen).
//
// The shapes are CSS clip-paths on two background boxes, so they are right from the first paint (no measuring).
// --cut is the height of the cut: from 1280 px wide the bar is one row, exactly 104 px tall, and the cut runs its full
// height; below that the bar wraps onto more rows and the cut stays a 40 px corner, so the text keeps its room.
//
// Between two cases (utils/case-slide.ts) the bar itself, its end piece and the selector stay put; the number and the
// title block (data-slide="0") slide out and the new ones slide in, first of the page's three groups. The arrows leave
// a note before the router moves: which way to slide (previous: from the left, also from case 01 to 04), and that
// keyboard focus stays on the arrow, which is still on screen afterwards.
// Arrow looks: white on hover and keyboard focus (a hard cut); pressed, the arrow's box moves 3 px the way it points
// (80 ms, none with motion off or "reduce motion").
//
// Entrance (the case page's first showing in a visit, [slug].vue): introAt is when the bar starts, in ms from the load
// sequence's 0 (main.css, plotter moves). From introAt: the bar slides in from the left edge (520 ms); at 200 ms the end
// piece comes in from 60 px to the right (400 ms) and the number rises into its slot (uncovered from below, 400 ms);
// the title is wiped in from the left at 260 ms (500 ms), the plain line under it at 360 ms (400 ms); the selector
// fades in at 420 ms. Without introAt everything is simply there.
import { noteSlide } from '~/utils/case-slide'

const props = defineProps<{
  number: string
  color: string
  title: string
  summary: string
  prev: { slug: string; title: string }
  next: { slug: string; title: string }
  total: string
  introAt?: number
}>()
const intro = computed(() => props.introAt !== undefined)
const at = (ms: number, more: Record<string, string | number> = {}) =>
  props.introAt === undefined ? undefined : { '--at': `${props.introAt + ms}ms`, ...more }
</script>

<template>
  <section aria-labelledby="case-title" class="relative text-[#E6F2FB] [--cut:40px] xl:[--cut:104px]">
    <!-- Bar body: ends 58 px before the page's right edge (32 px margin + 18 px end piece + 8 px gap), cut at the top right. -->
    <div
      class="bar-body absolute inset-y-0 left-0 right-[58px] bg-night"
      :class="{ 'p-slide': intro }"
      :style="at(0)"
      aria-hidden="true"
    />
    <!-- End piece: an 18 px strip that follows the cut, then runs straight down. -->
    <div
      data-bar="end"
      class="bar-end absolute inset-y-0 right-8"
      :class="{ 'p-rise': intro }"
      :style="{ background: color, ...at(200, { '--dx': '60px' }) }"
      aria-hidden="true"
    />

    <!-- Content. Right padding keeps it clear of the cut and the end piece. -->
    <div class="relative flex flex-wrap items-end gap-x-8 gap-y-4 py-6 pl-8 pr-[82px] xl:h-[104px] xl:flex-nowrap xl:items-center xl:py-0 xl:pr-[150px]">
      <!-- On phones the number takes its own row, so the title keeps the full width. -->
      <span
        data-slide="0"
        class="basis-full font-display text-5xl leading-none sm:basis-auto md:text-6xl"
        :class="{ 'p-wipe-up': intro }"
        :style="{ color, ...at(200, { '--pad': '4px' }) }"
        aria-hidden="true"
        >{{ number }}</span
      >
      <div data-slide="0" class="min-w-0 flex-1">
        <h1
          id="case-title"
          class="font-display text-2xl font-normal leading-tight text-white md:text-3xl"
          :class="{ 'p-wipe': intro }"
          :style="at(260, { '--dur': '500ms', '--pad': '4px' })"
        >{{ title }}</h1
        >
        <p class="mt-1.5 max-w-prose text-sm text-chip" :class="{ 'p-wipe': intro }" :style="at(360, { '--dur': '400ms', '--pad': '4px' })">{{ summary }}</p>
      </div>
      <!-- Selector: the arrows are 32 x 32 px, easy to tap. The small triangle in front is decoration. -->
      <nav aria-label="Other projects" class="flex w-full items-center gap-2 xl:w-auto" :class="{ 'p-fade': intro }" :style="at(420)">
        <span class="h-0 w-0 border-y-[5px] border-l-[7px] border-y-transparent border-l-chip" aria-hidden="true" />
        <div class="flex items-center bg-chip font-mono text-xs text-ink">
          <NuxtLink :to="`/projects/${prev.slug}`" :aria-label="`Previous project: ${prev.title}`" class="sel sel-prev" @click="noteSlide(-1, 'keep', prev.slug)">&lsaquo;</NuxtLink>
          <span class="px-1.5">case {{ number }} / {{ total }}</span>
          <NuxtLink :to="`/projects/${next.slug}`" :aria-label="`Next project: ${next.title}`" class="sel sel-next" @click="noteSlide(1, 'keep', next.slug)">&rsaquo;</NuxtLink>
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
/* Arrow buttons in the tab: 32 x 32 px with the arrow centred; white on hover (devices with a real pointer only, so a
   tap does not leave it white) and on keyboard focus; pressed, a 3 px nudge the way the arrow points. */
.sel {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  font-size: 16px;
  line-height: 1;
}
@media (hover: hover) {
  .sel:hover {
    background: #fff;
  }
}
.sel:focus-visible {
  background: #fff;
}
.sel-prev:active {
  transform: translateX(-3px);
}
.sel-next:active {
  transform: translateX(3px);
}
@media (prefers-reduced-motion: no-preference) {
  .sel {
    transition: transform 80ms cubic-bezier(0, 0, 0.2, 1);
  }
}
</style>
