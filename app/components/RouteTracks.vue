<script setup lang="ts">
// Route tracks: one thick navy track per project card. Each comes out from under the orange stripe, bends once at
// 45 degrees, and ends in a square of the project's route colour just left of its card. White chevrons crawl along
// each track toward the card in groups of three, and a thin side line follows each track on the outside of the fan.
// A small label (rt.01 to rt.04) sits at the start of each track.
// Decoration only: hidden from screen readers, and the crawl is off with reduced motion.
const props = defineProps<{
  cards: HTMLElement | null // the element holding the project cards (each card is an <article>)
  colors: string[] // route colour of each card, in card order
  introAt?: number[] // during the load sequence: when each card's number chip lights up (ms); the track lights with it
}>()

// Track shape, in pixels. The numbers live in hero-geometry.ts (TRACK), because the colour bands' labels keep clear
// of the tracks and need the same numbers.
//   RISE    how far the left part of each track sits above (-) or below (+) its card's middle: a fan
//   RUN     straight piece between the bend and the square; outer tracks bend nearer the cards
//   GAP     space between the square and the card (the card grows 4% on hover and must not cover the square)
//   SQUARE  the square's size
const { RISE, RUN, GAP, SQUARE } = TRACK
// The orange stripe's right edge, as a share of the width, at the top and the bottom (HeroDecor.vue: 650 and 390 of 1000).
const STRIPE_TOP = 0.65
const STRIPE_BOTTOM = 0.39
// Chevrons: groups of GROUP_SIZE, GROUP_STEP pixels apart inside a group, a new group about every GROUP_EVERY pixels,
// all moving SPEED pixels per second.
const GROUP_SIZE = 3
const GROUP_STEP = 8
const GROUP_EVERY = 60
const SPEED = 20
// Side line: its distance from the track's centre line (the track is 10 px wide, so 7 px of white between them),
// how far before the bend it starts, and how far before the square it stops.
const SIDE_OFFSET = 12
const SIDE_LEAD = 100
const SIDE_END_GAP = 12

// Load sequence: the tracks are drawn only after the cards are measured, so their waits count from the start of the
// load sequence (useIntroClock.ts), the same 0 ms as the cards' own animations, not from the moment they appear.
const clock = useIntroClock()

// Measured on the page: this layer's size, and where each card starts (left edge, middle height), from the layer's top-left.
const root = ref<HTMLElement | null>(null)
const size = ref({ w: 0, h: 0 })
const ends = ref<{ x: number; y: number }[]>([])

function measure() {
  if (!root.value || !props.cards) return
  const box = root.value.getBoundingClientRect()
  if (box.width === 0) {
    ends.value = [] // layer hidden (narrower than 1280px): nothing to draw
    return
  }
  size.value = { w: box.width, h: box.height }
  ends.value = [...props.cards.querySelectorAll('article')].map((card) => {
    const r = card.getBoundingClientRect()
    return { x: r.left - box.left, y: r.top + r.height / 2 - box.top }
  })
}

// Measure again whenever the layer, the card list or any card changes size (window resized, fonts loaded, text wrapped,
// a card opening its summary). Each card is watched too: when one opens, the list keeps its height, but the cards move.
let observer: ResizeObserver | undefined
watch(
  () => props.cards,
  (cards) => {
    observer?.disconnect()
    if (!cards || !root.value) return
    observer = new ResizeObserver(measure)
    observer.observe(root.value)
    observer.observe(cards)
    cards.querySelectorAll('article').forEach((card) => observer!.observe(card))
  },
  { immediate: true, flush: 'post' },
)
onBeforeUnmount(() => observer?.disconnect())

// Where the orange stripe's right edge is at height y, in pixels from the left.
function stripeAt(y: number) {
  return size.value.w * (STRIPE_TOP - (STRIPE_TOP - STRIPE_BOTTOM) * (y / size.value.h))
}

// Side line: a thin line beside the track, on the outside of the fan (above the upper tracks, below the lower ones).
// It starts with a short upright tick a little before the bend and ends with a dot a little before the square.
// Next to a 45-degree bend, a line SIDE_OFFSET away has its corner moved along by SIDE_OFFSET x tan(22.5 degrees),
// which is SIDE_OFFSET x (sqrt(2) - 1); without that, the line would pinch toward the track at the bend.
function sideLine(sideY: number, y: number, rise: number, turnX: number, bendX: number, endX: number) {
  const offset = Math.sign(rise) * SIDE_OFFSET
  const shift = SIDE_OFFSET * (Math.SQRT2 - 1)
  const leftY = sideY + offset
  const rightY = y + offset
  // Start SIDE_LEAD before the bend, but never under the stripe, so the tick always shows.
  const startX = Math.min(Math.max(turnX - SIDE_LEAD, stripeAt(leftY) + 12), turnX)
  const endAt = endX - SQUARE / 2 - SIDE_END_GAP
  return {
    d: `M ${startX} ${leftY} H ${turnX + shift} L ${bendX + shift} ${rightY} H ${endAt}`,
    tick: `M ${startX} ${leftY - 5} V ${leftY + 5}`,
    dot: { cx: endAt, cy: rightY },
  }
}

const tracks = computed(() =>
  ends.value.map((end, i) => {
    const rise = RISE[i % RISE.length]!
    const run = RUN[i % RUN.length]!
    const endX = end.x - GAP - SQUARE / 2 // the track ends at the square's centre, under the square
    const y = end.y
    const sideY = y + rise // height of the left part
    const bendX = endX - run // where the 45-degree piece meets the straight run
    const turnX = bendX - Math.abs(rise) // where the 45-degree piece meets the left part (45 degrees: across = down)
    // Start a little behind the stripe's edge at that height, so the track comes out from under the stripe.
    const startX = Math.min(stripeAt(sideY) - 24, turnX)
    const d = `M ${startX} ${sideY} H ${turnX} L ${bendX} ${y} H ${endX}`
    const length = turnX - startX + Math.SQRT2 * Math.abs(rise) + run

    // Chevron places, as a share of the track's length (0 = start, 1 = end). The gap between groups is stretched a
    // little so a whole number of groups fits the track exactly; then the loop from the end back to the start has no seam.
    const groups = Math.max(1, Math.round(length / GROUP_EVERY))
    const every = length / groups
    const marks: number[] = []
    for (let g = 0; g < groups; g++) {
      for (let j = 0; j < GROUP_SIZE; j++) marks.push((g * every + j * GROUP_STEP) / length)
    }

    // Label "rt.01" to "rt.04": just right of the stripe, on the inner side of the fan (the side line is on the outer side).
    // Inner side: below the upper tracks, above the lower ones; the track is 10 px thick and the label 9 px tall.
    const labelTop = rise < 0 ? sideY + 9 : sideY - 18
    const label = {
      text: `rt.${String(i + 1).padStart(2, '0')}`,
      style: { left: `${stripeAt(labelTop) + 18}px`, top: `${labelTop}px` },
    }

    return {
      d,
      marks,
      label,
      side: sideLine(sideY, y, rise, turnX, bendX, endX),
      seconds: length / SPEED,
      color: props.colors[i] ?? '#FFFFFF',
      square: { left: `${endX - SQUARE / 2}px`, top: `${y - SQUARE / 2}px` },
    }
  }),
)
</script>

<template>
  <!--
    clip-path: only the white area right of the orange stripe shows (the same corner points as the stripe in HeroDecor.vue,
    as percentages of the same box), so the tracks seem to come out from under the stripe at any window width.
  -->
  <div
    ref="root"
    class="pointer-events-none absolute inset-0 hidden xl:block"
    style="clip-path: polygon(65% 0, 100% 0, 100% 100%, 39% 100%)"
    aria-hidden="true"
  >
    <div
      v-for="(t, i) in tracks"
      :key="i"
      class="absolute inset-0"
      :class="{ intro: introAt }"
      :style="introAt ? { '--at': clock.wait(introAt[i] ?? 0) } : undefined"
    >
      <svg class="absolute inset-0 h-full w-full overflow-visible">
        <path :d="t.d" fill="none" stroke="#10243D" stroke-width="10" stroke-linejoin="miter" />
        <!-- Side line, its starting tick, and its end dot -->
        <path :d="t.side.d" fill="none" stroke="#10243D" stroke-width="1.5" stroke-linejoin="miter" />
        <path :d="t.side.tick" stroke="#10243D" stroke-width="1.5" />
        <circle :cx="t.side.dot.cx" :cy="t.side.dot.cy" r="2.5" fill="#10243D" />
      </svg>
      <!--
        Chevrons. offset-path puts each one on the track's line; offset-distance says how far along (0% start, 100% end).
        Each starts at its own place (--f, a share of the track) and all move to the end at the same speed,
        so the groups keep their shape.
      -->
      <span
        v-for="(f, k) in t.marks"
        :key="k"
        class="chev"
        :style="{ offsetPath: `path('${t.d}')`, '--f': f, '--t': `${t.seconds}s` }"
      />
      <span class="absolute whitespace-nowrap font-mono text-[9px] leading-none text-ink/70" :style="t.label.style">{{ t.label.text }}</span>
      <!-- Square in the route colour; drawn last, so the chevrons slide under it at the end of the track. -->
      <span class="absolute border-2 border-ink" :style="{ ...t.square, width: `${SQUARE}px`, height: `${SQUARE}px`, background: t.color }" />
    </div>
  </div>
</template>

<style scoped>
/*
  A chevron: a small square with only its top and right borders, turned 45 degrees, so it reads as ">".
  offset-rotate: auto turns it to follow the track (along the bends); the extra 45deg makes the corner point forward.
*/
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
  /* Each chevron runs the whole track in --t seconds; the negative delay starts it part-way, at its own place. */
  .chev {
    animation: crawl var(--t) linear infinite;
    animation-delay: calc(var(--f) * var(--t) * -1);
  }
  /* Load sequence: the track stays hidden until its card's number chip lights up, then appears in one hard cut. */
  .intro {
    animation: hidden-until var(--at) step-end;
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
@keyframes hidden-until {
  from,
  to {
    opacity: 0;
  }
}
</style>
