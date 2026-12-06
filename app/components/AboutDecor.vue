<script setup lang="ts">
// Decoration on the About page's first screen (design D, 2026-12-05), drawn over the white and sky halves and the
// stripe (about.vue draws those) and under the text:
//   the light-blue strip beside the stripe, the stripe again on top of it, the hatching, text and ruler on the stripe,
//   the navy bar under the text, the wire ring with its callout in the bottom-left corner, the bands E, F and G with
//   the year ruler in the bottom-right corner, and the road: a navy track from under the stripe to each stop on the
//   timeline, with white chevrons crawling along it and a square at each stop.
// It measures the page (the text column, the road's stops and the contact plate, marked `data-about` in about.vue)
// and works out the shapes in about-geometry.ts, in pixels. From 1280 px wide only (hidden xl:block).
// Decoration only: hidden from screen readers, clicks pass through.
import {
  aboutBands,
  aboutBar,
  aboutRing,
  aboutRoad,
  aboutStrip,
  aboutStripe,
  aboutStripeMarks,
  ABOUT_RING,
  type AboutLayout,
  type Box,
} from '~/utils/about-geometry'
import { wireRing } from '~/utils/wireframe-shapes'

// Entrance (about.vue, first visit only): when each group switches on, in ms from the load sequence's 0. Within a
// group the parts follow at fixed offsets (template below). Not given: everything is simply there.
const props = defineProps<{
  introAt?: { bar: number; ring: number; bands: number; stripe: number; ruler: number; callout: number }
}>()
const I = computed(() => props.introAt ?? { bar: 0, ring: 0, bands: 0, stripe: 0, ruler: 0, callout: 0 })

// The decoration is drawn only after the page is measured, so it appears a little after the text. The clock
// (useIntroClock.ts) lets its animations count from the same 0 ms as the text's. `playing` is true from the decoration's
// first drawing until the entrance is over (the callout's second line has typed by about callout + 620 ms); after that
// the parts carry no entrance, so a later redraw (a resized window) does not play it again. If the decoration appears
// after that moment (a very slow page), it simply shows.
const clock = useIntroClock()
const playing = ref(false)
let stopTimer = 0
onMounted(() => {
  const end = I.value.callout + 700
  if (!props.introAt || clock.late(end)) return
  playing.value = true
  stopTimer = window.setTimeout(() => (playing.value = false), end - clock.elapsed())
})
onBeforeUnmount(() => clearTimeout(stopTimer))

// A part's entrance: `move` is one of the terminal moves in main.css (or one below), `ms` its start on the load clock.
// Returns the class and timing to put on the part, or nothing once the entrance is over.
function ent(move: string, ms: number, more: Record<string, string | number> = {}) {
  return playing.value ? { class: move, style: { '--at': `${ms}ms`, ...more } } : {}
}

const root = useTemplateRef<HTMLElement>('root')
const layout = ref<AboutLayout | null>(null)

function measure() {
  const layer = root.value
  const hero = layer?.parentElement
  if (!layer || !hero || layer.offsetWidth === 0) {
    layout.value = null // hidden (narrower than 1280 px): nothing to draw
    return
  }
  const origin = hero.getBoundingClientRect()
  const box = (el: Element): Box => {
    const r = el.getBoundingClientRect()
    return {
      top: r.top - origin.top,
      bottom: r.bottom - origin.top,
      left: r.left - origin.left,
      right: r.right - origin.left,
    }
  }
  const text = hero.querySelector('[data-about="text"]')
  // Each stop is a row: the year, then the card (or plain label) in its cell. The cell is measured, not the card,
  // because a card grows 4% while pointed at, and that must not move the road.
  const stops = [...hero.querySelectorAll<HTMLElement>('[data-about="stop"]')]
  const cell = stops[0]?.querySelector('[data-about="cell"]')
  const plate = hero.querySelector('[data-about="plate"]')
  layout.value = {
    w: origin.width,
    h: origin.height,
    textBottom: text ? box(text).bottom : 0,
    cardLeft: cell ? box(cell).left : 0,
    stops: stops.map((li) => {
      const b = box(li)
      return { mid: (b.top + b.bottom) / 2, color: li.dataset.color || null }
    }),
    plate: plate ? box(plate) : null,
  }
}

// Measured again whenever the layer, the text or the plate changes size (window resized, text wrapped), and once more
// when the web fonts have loaded, since the fallback font has different letter widths.
let observer: ResizeObserver | null = null
onMounted(() => {
  const hero = root.value?.parentElement
  observer = new ResizeObserver(() => measure())
  if (root.value) observer.observe(root.value)
  for (const name of ['text', 'road', 'plate']) {
    const el = hero?.querySelector(`[data-about="${name}"]`)
    if (el) observer.observe(el)
  }
  measure()
  document.fonts?.ready.then(measure)
})
onBeforeUnmount(() => observer?.disconnect())

// The wire ring builds itself (WireframeObject.vue, `build`): the 24 rings round the tube, 17.5 ms apart, then the
// 8 long lines, 25 ms apart from 440 ms on, the orange one (the first long line in the shape) last.
const ringBuild = computed(() => {
  if (!playing.value) return undefined
  const at = I.value.ring
  return wireRing.lines.map((_, i) => (i < 24 ? at + i * 17.5 : at + 440 + (i === 24 ? 7 : i - 25) * 25))
})

// The ring's callout, one SVG text per line, so each line can type in on its own.
const CALLOUT = ['obj.02 / wire ring', '1 turn per 90 s / tilt 30']

const shapes = computed(() => {
  const L = layout.value
  if (!L) return null
  const r = aboutRing(L)
  return {
    stripe: aboutStripe(L),
    strip: aboutStrip(L),
    // The ruler on the stripe starts below the ring's callout and the text, so its numbers stay clear of both.
    marks: aboutStripeMarks(L, Math.max(0.6 * L.h, r.bottom + 24, L.textBottom + 24)),
    bar: aboutBar(L),
    bands: aboutBands(L),
    ring: r,
    road: aboutRoad(L),
  }
})

// Chevrons along the road's main track, as on home's route tracks (RouteTracks.vue): groups of three, 8 px apart,
// a new group about every 60 px, all crawling toward the stops at 20 px per second. The gap between groups is stretched
// a little so a whole number of groups fits the track; then the loop from the end back to the start has no seam.
const chevrons = computed(() => {
  const r = shapes.value?.road
  if (!r) return null
  const groups = Math.max(1, Math.round(r.length / 60))
  const every = r.length / groups
  const marks: number[] = []
  for (let g = 0; g < groups; g++) for (let j = 0; j < 3; j++) marks.push((g * every + j * 8) / r.length)
  return { marks, seconds: r.length / 20 }
})

// Each time the decoration is drawn during the entrance: its animations start counting from the load sequence's 0,
// not from the moment their part appeared. The road's chevrons are left alone (they crawl all the time).
watch(
  [() => shapes.value, playing],
  () => {
    if (!playing.value || !root.value) return
    for (const a of root.value.getAnimations({ subtree: true })) {
      if (!(a as CSSAnimation).animationName?.startsWith('crawl')) clock.align(a)
    }
  },
  { flush: 'post' },
)

const f = (n: number) => n.toFixed(1)
const px = (n: number) => `${n.toFixed(1)}px`
</script>

<template>
  <div ref="root" class="pointer-events-none absolute inset-0 hidden xl:block" aria-hidden="true">
    <template v-if="shapes">
      <!-- Wire ring, first, so the callout and everything else is drawn over it. A point at the ring's centre; the
           drawing is centred on it. It turns once per 90 s while motion is allowed (WireframeObject.vue). -->
      <div class="absolute" :style="{ left: px(shapes.ring.cx), top: px(shapes.ring.cy) }">
        <WireframeObject
          data-about-deco="ring"
          :shape="wireRing"
          :tilt="ABOUT_RING.TILT"
          :turn-seconds="ABOUT_RING.SECONDS"
          :start-angle="18"
          :build="ringBuild"
          class="absolute left-0 top-0 max-w-none -translate-x-1/2 -translate-y-1/2"
          :style="{ width: px(shapes.ring.size) }"
        />
      </div>

      <svg class="absolute inset-0 h-full w-full">
        <!-- Light-blue strip, then the stripe again over its tucked-in edge. -->
        <path data-about-deco="strip" :d="shapes.strip.d" fill="#B9DDF4" />
        <path :d="shapes.strip.inset" fill="none" stroke="#10243D" stroke-width="1" />
        <circle :cx="shapes.strip.dot[0]" :cy="shapes.strip.dot[1]" r="2.5" fill="#10243D" />
        <HeroBandLabel :label="shapes.strip.label" color="#10243D" />
        <path :d="shapes.stripe" fill="#FF7A2F" />

        <!-- Stripe detail. clipPath: the hatching shows only inside its slanted box, 6 px in from both stripe edges. -->
        <clipPath id="about-hatch"><path :d="shapes.marks.clip" /></clipPath>
        <!-- The hatching already carries a clip-path (its box), so its entrance goes on a group around it. -->
        <g v-bind="ent('t-flicker', I.stripe, { '--dur': '160ms' })">
          <path :d="shapes.marks.hatch" clip-path="url(#about-hatch)" stroke="#10243D" stroke-width="4" />
        </g>
        <text
          v-bind="ent('t-type', I.stripe + 20, { '--n': 17, '--ms': '12ms', '--pad': '2px' })"
          :x="f(shapes.marks.text.x)"
          :y="f(shapes.marks.text.y)"
          :transform="`rotate(${f(shapes.marks.text.angle)} ${f(shapes.marks.text.x)} ${f(shapes.marks.text.y)})`"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#10243D"
          class="font-mono text-[10px]"
        >
          about 02 // 26.12
        </text>
        <path
          v-bind="ent('t-down', I.stripe + 40, { '--n': 12, '--ms': '30ms', '--pad': '2px' })"
          :d="shapes.marks.ticks"
          stroke="#10243D"
          stroke-width="1"
        />
        <text
          v-for="(n, i) in shapes.marks.numbers"
          :key="n.y"
          v-bind="ent('t-on', I.stripe + 60 + i * 45)"
          data-about-deco="num"
          :x="f(n.x)"
          :y="n.y"
          text-anchor="end"
          dominant-baseline="central"
          fill="#10243D"
          class="font-mono text-[9px]"
        >
          {{ n.text }}
        </text>

        <!-- Navy bar under the text, with its end piece and three chevrons. -->
        <path
          v-for="(d, i) in shapes.bar.pieces"
          :key="`b${i}`"
          v-bind="ent('t-flicker', I.bar)"
          data-about-deco="bar"
          :d="d"
          fill="#10243D"
        />
        <!-- Chevrons: light one by one, then all blink off once (chev-light, below). -->
        <path
          v-for="(d, i) in shapes.bar.chevrons"
          :key="`c${i}`"
          v-bind="ent('chev-light', I.bar + 200 + i * 60, { '--blink': `${I.bar + 400}ms` })"
          :d="d"
          fill="none"
          stroke="#FFFFFF"
          stroke-width="2.5"
        />

        <!-- Ring callout: dot on the orange outer line, leader, two lines of text (facts about the drawing only). -->
        <!-- pathLength="1": the leader counts as 1 long, so its entrance can draw it in quarters (leader-draw). -->
        <path
          v-bind="ent('leader-draw', I.callout + 20)"
          :d="shapes.ring.leader"
          pathLength="1"
          fill="none"
          stroke="#10243D"
          stroke-width="1"
        />
        <circle
          v-bind="ent('t-flicker', I.callout, { '--dur': '160ms' })"
          :cx="shapes.ring.dot[0]"
          :cy="shapes.ring.dot[1]"
          r="2.5"
          fill="#FF7A2F"
        />
        <g data-about-deco="callout" fill="#10243D" fill-opacity="0.7" class="font-mono text-[10px]">
          <text
            v-for="(line, i) in CALLOUT"
            :key="i"
            v-bind="ent('t-type', I.callout + 100 + i * CALLOUT[0]!.length * 12, { '--n': line.length, '--ms': '12ms', '--pad': '2px' })"
            :x="shapes.ring.text.x"
            :y="shapes.ring.text.y + 10 + i * 14"
          >
            {{ line }}
          </text>
        </g>

        <!-- Bands E (white), F (night), G (orange corner). paint-order stroke: the white stroke is drawn first and the
             fill over it, so only its outer half shows, as a white border. -->
        <template v-if="shapes.bands">
          <path v-bind="ent('t-flicker', I.bands, { '--dur': '200ms' })" data-about-deco="E" :d="shapes.bands.E" fill="#FFFFFF" />
          <path
            v-bind="ent('t-flicker', I.bands + 100, { '--dur': '200ms' })"
            data-about-deco="F"
            :d="shapes.bands.F"
            fill="#14233A"
            stroke="#FFFFFF"
            stroke-width="24"
            paint-order="stroke"
          />
          <path
            v-bind="ent('t-flicker', I.bands + 180, { '--dur': '200ms' })"
            data-about-deco="G"
            :d="shapes.bands.G"
            fill="#FF7A2F"
            stroke="#FFFFFF"
            stroke-width="20"
            paint-order="stroke"
          />
          <g v-bind="ent('t-on', I.bands + 260)"><HeroBandLabel :label="shapes.bands.label" color="#10243D" /></g>
          <g v-if="shapes.bands.ruler" data-about-deco="ruler" class="font-mono text-[10px]" fill="#FFFFFF">
            <text
              v-bind="ent('t-type', I.ruler, { '--n': 17, '--ms': '12ms', '--pad': '2px' })"
              :x="f(shapes.bands.ruler.x0)"
              :y="f(shapes.bands.ruler.textY)"
            >
              [ 2021 to 2026 ]
            </text>
            <rect
              v-bind="ent('t-type', I.ruler + 60, { '--n': 8, '--ms': '30ms', '--pad': '1px' })"
              :x="shapes.bands.ruler.thick.x"
              :y="shapes.bands.ruler.thick.y"
              :width="shapes.bands.ruler.thick.w"
              height="4"
            />
            <path
              v-bind="ent('t-type', I.ruler + 20, { '--n': 16, '--ms': '20ms', '--pad': '3px' })"
              :d="shapes.bands.ruler.thin"
              stroke="#FFFFFF"
              stroke-width="1"
            />
            <path
              v-bind="ent('t-type', I.ruler + 20, { '--n': 16, '--ms': '20ms', '--pad': '3px' })"
              :d="shapes.bands.ruler.ticks"
              stroke="#FFFFFF"
              stroke-width="1"
            />
            <path v-bind="ent('marker-drop', I.ruler + 340)" :d="shapes.bands.ruler.marker" fill="#FF7A2F" />
            <text
              v-bind="ent('t-type', I.ruler + 360, { '--n': 4, '--ms': '12ms', '--pad': '2px' })"
              :x="f(shapes.bands.ruler.end)"
              :y="f(shapes.bands.ruler.textY)"
            >
              2026
            </text>
          </g>
        </template>
      </svg>

      <!--
        The road. clip-path: only the sky right of the stripe shows (the stripe's right edge: 65% of the width at the
        top, 39% at the bottom), so the track comes out from under the stripe at any window width.
      -->
      <div v-if="shapes.road" class="absolute inset-0" style="clip-path: polygon(65% 0, 100% 0, 100% 100%, 39% 100%)">
        <svg class="absolute inset-0 h-full w-full">
          <path
            data-about-deco="road"
            :d="shapes.road.main"
            fill="none"
            stroke="#10243D"
            stroke-width="10"
            stroke-linejoin="miter"
          />
          <path
            v-for="(b, i) in shapes.road.branches"
            :key="i"
            :d="b.d"
            fill="none"
            stroke="#10243D"
            :stroke-width="b.width"
            stroke-linejoin="miter"
          />
        </svg>
        <!-- Chevrons on the main track: offset-path puts each on the track's line, offset-distance says how far along. -->
        <template v-if="chevrons">
          <span
            v-for="(m, k) in chevrons.marks"
            :key="k"
            class="chev"
            :style="{
              offsetPath: `path('${shapes.road.main}')`,
              '--f': m,
              '--t': `${chevrons.seconds}s`,
            }"
          />
        </template>
        <!-- Squares, drawn last so the chevrons slide under the last one. -->
        <span
          v-for="(s, i) in shapes.road.squares"
          :key="`s${i}`"
          data-about-deco="square"
          class="absolute h-[14px] w-[14px] border-2 border-ink"
          :style="{ left: px(s.x), top: px(s.y), background: s.color }"
        />
      </div>
    </template>
  </div>
</template>

<style scoped>
/* A chevron, as on home (RouteTracks.vue): a small square with its top and right borders, turned to point forward. */
.chev {
  position: absolute;
  left: 0;
  top: 0;
  width: 5px;
  height: 5px;
  border-top: 2px solid #fff;
  border-right: 2px solid #fff;
  offset-distance: calc(var(--f) * 100%);
  offset-rotate: auto 45deg;
}
@media (prefers-reduced-motion: no-preference) {
  /* Each chevron runs the whole track in --t seconds; the negative delay starts it part-way, at its own place.
     The header's motion switch stops it too (main.css). */
  .chev {
    animation: crawl var(--t) linear infinite;
    animation-delay: calc(var(--f) * var(--t) * -1);
  }
}
/*
  Entrance moves used only here (the shared ones are in main.css):
    chev-light   a bar chevron is off until its moment (--at), then all three blink off for 60 ms (--blink);
    leader-draw  the callout's leader draws from the dot to the text in 4 steps (its length counts as 1: pathLength);
    marker-drop  the ruler's orange marker drops 10 px into place in 2 steps.
*/
@media (prefers-reduced-motion: no-preference) {
  .chev-light {
    animation:
      t-on var(--at) step-end,
      t-on 60ms step-end var(--blink);
  }
  .leader-draw {
    stroke-dasharray: 1 1;
    animation: leader-draw 120ms steps(4, end) var(--at) backwards;
  }
  .marker-drop {
    animation: marker-drop 80ms step-end var(--at) backwards;
  }
}
@keyframes leader-draw {
  from {
    stroke-dashoffset: 1;
  }
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes marker-drop {
  0% {
    opacity: 0;
    transform: translateY(-10px);
  }
  50% {
    opacity: 1;
    transform: translateY(-5px);
  }
  100% {
    opacity: 1;
    transform: none;
  }
}
@keyframes crawl {
  from {
    offset-distance: 0%;
  }
  to {
    offset-distance: 100%;
  }
}
</style>
