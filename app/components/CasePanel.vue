<script setup lang="ts">
// Drawing panel on a case page, in the style of a flat racing-game poster: a sky field with a navy outline and corner
// ticks, crossed by three stripes (white, orange, white) at the slant of the home page's orange stripe, a small block
// of dots in one corner, the case's line drawing in the middle (the default slot, CaseDrawing.vue), and the result
// cells along the foot (CaseCells.vue) when the case text gives "x of y" figures. The caption sits above the frame:
// "fig.NN" and a phrase.
//
// The stripes are their own layer (CaseStripes.vue), drawn in the drawing's units and laid exactly over the drawing's
// box, behind it, so the drawing's main object sits on them at any window size. Leaned with skewX(-29): 0.55 units to
// the right for every unit up, the home stripe's slant at 1920 x 913. The frame hides the parts that run past its edges.
// Each case has its own place for them, one step further right per case (01 furthest left, 04 furthest right): the box
// moves sideways by that case's steps, drawing and stripes together (the .case-box rule below; chosen 2026-12-17,
// sketch: sketches/case-stripes.html, option E).
//
// Between two cases (utils/case-slide.ts) the frame, the dot block and the view switch stay put; the caption, the
// drawing and the cells (data-slide="2") slide out and the new ones slide in, the last of the page's three groups. The
// frame hides whatever slides past its edges, so the new drawing seems to pass behind the frame's border. The stripes do
// not slide: they glide from the old case's place to the new one's as the new case comes in, so "next" always moves them
// right and "previous" left (utils/stripe-glide.ts).
//
// Entrance (the case page's first showing in a visit, [slug].vue): introAt is when the panel starts, in ms from the load
// sequence's 0. Times below are from introAt (200 ms on the page, so the plot starts at 560 ms):
//   0    an orange line traces the frame, round from the top-left corner, one edge every 150 ms (to 600 ms); the dot
//        grid inside fades in (300 ms)
//   100  the three stripes sweep up along their slant, 60 and 50 ms apart (CaseStripes.vue)
//   300  the caption slides in from 8 px to the left
//   360  the pen plots the drawing (utils/case-plot.ts): 800 ms, then the labels
//   500  the frame's navy border and its corner ticks show; the cells' strip slides up from the frame's foot and its
//        figures are wiped in from 800 (CaseCells.vue)
//   560  the dot block and the view switch fade in
//   600  the orange trace fades out (200 ms)
// The drawing is hidden until the pen starts (t-on), so a fresh page load never shows the finished drawing first; if
// the script never runs, it simply shows when the plot would have ended.
//
// The view switch (ViewSwitch.vue, top-left corner, part of the frame) changes the drawing between 3D and 2D: the old
// one fades out while the pen draws the new one (utils/view-swap.ts). A click during the entrance's plot ends the plot
// first; moving to another case or turning motion off ends a switch that is still running.
import type { Figure } from '~/data/projects'
import { PLOT_MS, plotDrawing } from '~/utils/case-plot'
import { orangeMidOffset } from '~/utils/case-drawing-kit'
import { easeOut, motionOk } from '~/utils/page-sheet'
import { cancelGlide, glideStripes, placementOf, type Placement } from '~/utils/stripe-glide'
import { cancelSwap, swapView, visibleView } from '~/utils/view-swap'

const props = defineProps<{ code: string; caption: string; color: string; figures?: Figure[]; introAt?: number }>()

const T = { trace: 0, grid: 0, caption: 300, plot: 360, frame: 500, dots: 560, traceOut: 600 }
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
  const svg = visibleView(drawing.value)
  if (!svg) return
  endPlot = plotDrawing(svg, props.introAt + T.plot, easeOut(), clock.align)
  plotting.value = true
})
// The header's motion switch turned off mid-plot: the drawing shows at once, finished.
watch(useMotionOff(), (off) => {
  if (off) {
    endPlot?.()
    cancelSwap()
    cancelGlide()
  }
})

// The view switch. The watch starts once the page is on screen, after the shared value has copied the saved choice
// from the page root (useView.ts): that copy is not a change the visitor made, so it must not animate.
const view = useView()
onMounted(() => {
  watch(view, (_, before) => {
    endPlot?.()
    const to = visibleView(drawing.value)
    const from = drawing.value?.querySelector<SVGSVGElement>(`svg.case-view[data-view="${before}"][data-size="${to?.dataset.size}"]`)
    if (to && from) swapView(from, to)
  })
})
// Another case: its drawing is put into the same four places, so a switch still running is ended first.
watch(() => props.code, cancelSwap)

// The stripes' place: the case's number (0 to 3) and the lane's offset go to the .case-box rule below.
const boxVars = computed(() => ({ '--case-index': Number(props.code) - 1, '--lane': orangeMidOffset() }))
// Another case: note where the stripes are drawn before it goes in ('pre': before the page changes), then let them
// glide to their new place once it is in ('post').
const stripes = useTemplateRef<{ $el: SVGSVGElement }>('stripes')
let stripesWere: Placement | null = null
watch(
  () => props.code,
  () => (stripesWere = stripes.value ? placementOf(stripes.value.$el) : null),
  { flush: 'pre' },
)
watch(
  () => props.code,
  () => {
    if (stripes.value && stripesWere) glideStripes(stripes.value.$el, stripesWere)
    stripesWere = null
  },
  { flush: 'post' },
)
onBeforeUnmount(cancelGlide)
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
        <!-- Dot block: 5 x 3 navy dots in the top-right corner, over the stripes. From 1024 px only: on phones the
             drawing fills the frame. -->
        <div
          data-dots
          class="absolute right-4 top-4 z-10 hidden grid-cols-5 gap-2 lg:grid"
          :class="{ 'p-fade': intro }"
          :style="at(T.dots)"
          aria-hidden="true"
        >
          <span v-for="i in 15" :key="i" class="h-[3px] w-[3px] rounded-full bg-ink" />
        </div>
        <!-- View switch: the top-left corner, across from the dot block, over the stripes; shows with the dot block. -->
        <ViewSwitch class="absolute left-4 top-4 z-10" :class="{ 'p-fade': intro }" :style="at(T.dots)" />
        <!--
          The drawing, centred. At most 480 px wide (its own size, so its 16-unit labels never pass 16 px); on tall
          windows (tailwind.config.ts) up to 700 px, where the labels switch to 11 units (CaseDrawing.vue).
          Phones: a 3:2 area with less padding, so the labels stay at least 9 px; from 1024 px: whatever height is left.
          Room for the view switch in the top-left corner: on phones a row above the drawing area (the drawing keeps
          its size); from 1024 px a deeper top padding. So no line or label of the drawing runs under the switch.
        -->
        <div class="relative flex min-h-0 flex-1 flex-col">
          <div class="h-11 shrink-0 lg:hidden" aria-hidden="true" />
          <!-- [container-type:size]: inside this area, 100cqw and 100cqh are its width and height (the .case-box rule). -->
          <div class="relative flex aspect-[3/2] items-center justify-center p-3 [container-type:size] lg:aspect-auto lg:min-h-0 lg:flex-1 lg:p-5 lg:pt-14">
            <!-- The drawing's box, with the stripes in it, moved sideways to its case's place (.case-box). Only the
                 drawing inside slides; the stripes glide to the next case's place (see the header comment). -->
            <div
              class="case-box relative h-full w-full max-w-[var(--box-max)] [--box-max:480px] tall:[--box-max:700px]"
              :style="boxVars"
            >
              <CaseStripes ref="stripes" class="absolute inset-0 h-full w-full" :intro-at="intro ? introAt : undefined" />
              <div
                ref="drawing"
                data-slide="2"
                class="relative h-full w-full"
                :class="{ 't-on': intro && !plotting }"
                :style="intro && !plotting ? at(T.plot + PLOT_MS + 40) : undefined"
              >
                <slot />
              </div>
            </div>
          </div>
          <CaseCells
            v-if="figures?.length"
            data-slide="2"
            :figures="figures"
            :color="color"
            :intro-at="intro ? introAt! + T.frame : undefined"
            class="relative"
          />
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
/*
  The stripes' place on each case. The box (stripes and drawing together) moves sideways by two amounts:
    the case's steps   (index - 1.5) x --step: cases 01 to 04 evenly around the middle, 01 furthest left
    its drift, undone  the drawing is fitted and centred in its box, and the stripes lean, so where they land on their
                       own depends on the box's size (each case's box is a different height: the result cells take
                       room from it). Measured against a box of the drawing's own shape (3:2, as wide as this one),
                       the difference is moved back.
  With 100cqw and 100cqh (the drawing area's width and height; the box fills its height): --bw is the box's width and
  --k the size of one drawing unit in px. --lane (14) is how far right of the drawing's centre the orange stripe
  crosses its middle height, in drawing units (utils/case-drawing-kit.ts); 0.2772 is half the lean (tan 29 degrees / 2).
  Pure CSS, so the stripes are in their place from the first paint and after any resize, with no script.
*/
.case-box {
  --bw: min(100cqw, var(--box-max));
  --k: min(var(--bw) / 480, 100cqh / 320);
  /* The distance between two neighbouring cases' places: 2.5 % of the drawing area's width, as in the sketch (27 px on
     a 1920 x 1000 window, 13 px at 1366 x 768, 8 px on a phone, where the drawing has little room to spare). Never
     under 6 px, so the step still shows, nor over 28 px, so very wide windows do not push the drawings far off centre. */
  --step: clamp(6px, 2.5cqw, 28px);
  transform: translateX(
    calc(
      (var(--case-index) - 1.5) * var(--step) + var(--lane) * (var(--bw) / 480 - var(--k)) + 0.2772 *
        (var(--bw) * 2 / 3 - 100cqh)
    )
  );
}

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
