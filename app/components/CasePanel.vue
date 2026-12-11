<script setup lang="ts">
// Drawing panel on a case page, in the style of a flat racing-game poster: a sky field with a navy outline and corner
// ticks, crossed by three stripes (white, orange, white) at the slant of the home page's orange stripe, a small block
// of dots in one corner, the case's line drawing in the middle (the default slot), and the result cells along the foot
// (CaseCells.vue) when the case text gives "x of y" figures. The caption sits above the frame: "fig.NN" and a phrase.
//
// The stripes are boxes leaned with skewX(-29deg): 0.55 px to the right for every 1 px up, the home stripe's slant
// at 1920 x 913. A skew keeps that angle at any panel size; the frame hides the parts that run past its edges.
//
// Between two cases (utils/case-slide.ts) the frame, the stripes and the dot block stay put; the caption and the
// drawing with its cells (data-slide="2") slide out and the new ones slide in, the last of the page's three groups.
// The frame hides whatever slides past its edges, so the new drawing seems to pass behind the frame's border.
//
// Entrance (the case page's first showing in a visit, [slug].vue): introAt is when the panel starts, in ms from the load
// sequence's 0. Times below are from introAt (200 ms on the page, so the plot starts at 560 ms):
//   0    an orange line traces the frame, round from the top-left corner, one edge every 150 ms (to 600 ms); the dot
//        grid inside fades in (300 ms)
//   100  the three stripes sweep up along their slant, 60 and 50 ms apart (main.css, p-sweep)
//   300  the caption slides in from 8 px to the left
//   360  the pen plots the drawing (utils/case-plot.ts): 800 ms, then the labels
//   500  the frame's navy border and its corner ticks show; the cells' strip slides up from the frame's foot and its
//        figures are wiped in from 800 (CaseCells.vue)
//   560  the dot block fades in
//   600  the orange trace fades out (200 ms)
// The drawing is hidden until the pen starts (t-on), so a fresh page load never shows the finished drawing first; if
// the script never runs, it simply shows when the plot would have ended.
import type { Figure } from '~/data/projects'
import { PLOT_MS, plotDrawing } from '~/utils/case-plot'
import { easeOut, motionOk } from '~/utils/page-sheet'

const props = defineProps<{ code: string; caption: string; color: string; figures?: Figure[]; introAt?: number }>()

const T = { trace: 0, grid: 0, stripes: [100, 160, 210], caption: 300, plot: 360, frame: 500, dots: 560, traceOut: 600 }
const intro = computed(() => props.introAt !== undefined)
// The timing for a part's entrance move: its start (and any other settings), or nothing when there is no entrance.
const at = (ms: number, more: Record<string, string | number> = {}) =>
  props.introAt === undefined ? undefined : { '--at': `${props.introAt + ms}ms`, ...more }
// The four edges of the trace, in drawing order, each with its start.
const edges = ['top', 'right', 'bottom', 'left'].map((side, i) => ({ side, style: at(T.trace + i * 150, { '--out': `${props.introAt! + T.traceOut}ms` }) }))

// The plot. useIntroClock lets the script's animations count from the same 0 ms as the CSS moves.
const clock = useIntroClock()
const drawing = useTemplateRef<HTMLElement>('drawing')
const plotting = ref(false)
let endPlot: (() => void) | null = null
onMounted(() => {
  if (props.introAt === undefined || !motionOk()) return
  const svg = drawing.value?.querySelector('svg')
  if (!svg) return
  endPlot = plotDrawing(svg, props.introAt + T.plot, easeOut(), clock.align)
  plotting.value = true
})
// The header's motion switch turned off mid-plot: the drawing shows at once, finished.
watch(useMotionOff(), (off) => {
  if (off) endPlot?.()
})
</script>

<template>
  <div class="flex flex-col">
    <p
      data-caption
      data-slide="2"
      class="mb-3 flex items-center gap-2 font-mono text-xs text-ink"
      :class="{ 'p-rise': intro }"
      :style="at(T.caption, { '--dx': '-8px', '--dur': '300ms' })"
    >
      <span class="h-[7px] w-[7px] shrink-0 bg-ink" aria-hidden="true" />
      <span>fig.{{ code }}</span>
      <span>{{ caption }}</span>
    </p>
    <!-- Wrapper without clipping, so the corner ticks can sit just outside the frame. -->
    <div class="relative flex min-h-0 flex-1 flex-col">
      <KitTicks :offset="-8" :size="10" :intro-at="intro ? introAt! + T.frame : undefined" />
      <div
        data-panel
        class="relative flex min-h-0 flex-1 flex-col overflow-hidden border-[1.5px] border-ink bg-sky"
        :class="{ 'frame-in': intro }"
        :style="at(T.frame)"
      >
        <!-- Dot grid (chosen 2026-12-11; sketch: sketches/case-fill.html): a white dot every 16 px behind everything in
             the frame, like the model window on the team-select board (reference 04). First in the frame, so the
             stripes and the drawing are drawn over it. -->
        <div class="dot-grid pointer-events-none absolute inset-0" :class="{ 'p-fade': intro }" :style="at(T.grid)" aria-hidden="true" />
        <!-- Stripes: decoration. One leaned box holds all three, so their gaps stay even. -->
        <div class="absolute inset-y-0 left-[36%] flex -skew-x-[29deg]" aria-hidden="true">
          <span data-stripe class="w-16 bg-white" :class="{ 'p-sweep': intro }" :style="at(T.stripes[0]!)" />
          <span data-stripe class="ml-3.5 w-[22px] bg-accent" :class="{ 'p-sweep': intro }" :style="at(T.stripes[1]!)" />
          <span data-stripe class="ml-2.5 w-2 bg-white" :class="{ 'p-sweep': intro }" :style="at(T.stripes[2]!)" />
        </div>
        <!-- Dot block: 5 x 3 navy dots in the top-right corner. From 1024 px only: on phones the drawing fills the frame. -->
        <div
          data-dots
          class="absolute right-4 top-4 hidden grid-cols-5 gap-2 lg:grid"
          :class="{ 'p-fade': intro }"
          :style="at(T.dots)"
          aria-hidden="true"
        >
          <span v-for="i in 15" :key="i" class="h-[3px] w-[3px] rounded-full bg-ink" />
        </div>
        <!--
          The drawing, centred. At most 480 px wide (its own size, so its 16-unit labels never pass 16 px); on tall
          windows (tailwind.config.ts) up to 700 px, where the labels switch to 11 units (CaseDrawingLabel.vue).
          Phones: a 3:2 area with less padding, so the labels stay at least 9 px; from 1024 px: whatever height is left.
        -->
        <!-- The sliding part: the drawing and the cells, in one box that takes the frame's room below the dots. -->
        <div data-slide="2" class="relative flex min-h-0 flex-1 flex-col">
          <div class="relative flex aspect-[3/2] items-center justify-center p-3 lg:aspect-auto lg:min-h-0 lg:flex-1 lg:p-5">
            <div
              ref="drawing"
              class="h-full w-full max-w-[480px] tall:max-w-[700px]"
              :class="{ 't-on': intro && !plotting }"
              :style="intro && !plotting ? at(T.plot + PLOT_MS + 40) : undefined"
            >
              <slot />
            </div>
          </div>
          <CaseCells v-if="figures?.length" :figures="figures" :color="color" :intro-at="intro ? introAt! + T.frame : undefined" class="relative" />
        </div>
      </div>
      <!-- The trace: four orange lines over the frame's edges, drawn one after another, gone once the frame shows. -->
      <template v-if="intro">
        <span v-for="e in edges" :key="e.side" class="trace" :class="`trace-${e.side}`" :style="e.style" aria-hidden="true" />
      </template>
    </div>
  </div>
</template>

<style scoped>
/* The dot grid: one white dot (1.4 px radius, 60 % strong) in the middle of every 16 px tile. */
.dot-grid {
  background-image: radial-gradient(circle at 8px 8px, rgb(255 255 255 / 0.6) 1.4px, transparent 1.5px);
  background-size: 16px 16px;
}
/*
  The trace's edges: 2 px orange lines on the frame's border. Each is drawn out from the corner where the last one
  ended (transform-origin), at one speed (linear), then all four fade together. Without the entrance moves (reduce
  motion, motion switch off) they stay invisible (opacity 0).
*/
.trace {
  position: absolute;
  background: #ff7a2f;
  opacity: 0;
  pointer-events: none;
}
.trace-top {
  inset: 0 0 auto 0;
  height: 2px;
  transform-origin: left;
}
.trace-right {
  inset: 0 0 0 auto;
  width: 2px;
  transform-origin: top;
}
.trace-bottom {
  inset: auto 0 0 0;
  height: 2px;
  transform-origin: right;
}
.trace-left {
  inset: 0 auto 0 0;
  width: 2px;
  transform-origin: bottom;
}
@media (prefers-reduced-motion: no-preference) {
  .trace-top,
  .trace-bottom {
    animation:
      trace-x 150ms linear var(--at) both,
      trace-out 200ms var(--ease-out) var(--out) both;
  }
  .trace-right,
  .trace-left {
    animation:
      trace-y 150ms linear var(--at) both,
      trace-out 200ms var(--ease-out) var(--out) both;
  }
  /* The frame's navy border shows as the trace finishes. */
  .frame-in {
    animation: frame-in 200ms var(--ease-out) var(--at) backwards;
  }
}
@keyframes trace-x {
  from {
    transform: scaleX(0);
  }
}
@keyframes trace-y {
  from {
    transform: scaleY(0);
  }
}
@keyframes trace-out {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}
@keyframes frame-in {
  from {
    border-color: transparent;
  }
}
</style>
