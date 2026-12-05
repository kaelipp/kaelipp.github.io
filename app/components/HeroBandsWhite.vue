<script setup lang="ts">
// Colour bands on the white side of the home hero, plus the detail on the orange stripe and the long line
// (letters from the user's drawing of 2026-12-05):
//   C  light blue, top right: its curved left edge turns into a straight edge in the gap between cards 02 and 03,
//      so cards 01 and 02 sit on it; label "zn.c / cards 01-02";
//   E  sky blue, F night navy, G mint: three bands that rise from the bottom parallel to the stripe and bend round
//      one shared centre to run right; E's top edge passes just above the route plate, F runs behind the plate's
//      lower half and carries the long line (HeroLongLine.vue); G fills the bottom-right corner when there is room.
//      E has a thin white line inside its edge, ending in a dot just before the plate;
//   on the stripe: hatching near the top, "route origin // 26.12" running up along it, and a ruler on its blue-side
//   edge, numbered by height (".68" = 68% of the way down).
// The layer sits above the white area and the stripe (after HeroDecor in index.vue) and below the corner brackets,
// route tracks and content. Shapes: hero-geometry.ts, from the measured layout (useHeroLayout.ts), in pixels.
// From 1280 px wide only (hidden xl:block). Decoration only: hidden from screen readers.
const props = defineProps<{
  intro?: boolean
  sweepAt?: number // load sequence (index.vue): when the stripe's sweep starts, and how long it takes (ms)
  sweepMs?: number
  lineAt?: number // when the long line appears (ms)
}>()

const root = useTemplateRef<HTMLElement>('root')
const layout = useHeroLayout(root)

const shapes = computed(() => {
  const L = layout.value
  if (!L) return null
  const bends = bendBands(L)
  return {
    c: bandC(L),
    bends,
    stripe: stripeDetail(L, bandA(L)),
    line: bends ? longLine(L, bends) : null,
  }
})

// First view: the layer slides in from the right with the stripe and the white area (the same move as HeroDecor.vue:
// 70% of the width, same length, easing and planned start). It is drawn only once the page's script has measured the
// hero, so its slide would start late; the clock (useIntroClock.ts) sets it to count from the same 0 ms as the
// stripe's, which puts it exactly where the stripe is at that moment. If the sweep is already over by the time the
// layer is drawn, it fades in over 200 ms instead.
const clock = useIntroClock()
const SWEEP_AT = props.sweepAt ?? 0
const SWEEP_END = SWEEP_AT + (props.sweepMs ?? 0)
const entry = computed((): { class?: string; style?: Record<string, string> } => {
  if (!props.intro) return {}
  if (clock.late(SWEEP_END)) return { class: 'fade-late' }
  return { class: 'sweep', style: { animationDelay: `${SWEEP_AT}ms` } }
})
// Runs each time the drawing is put on the page (flush: 'post' waits until it is there).
const drawing = useTemplateRef<SVGSVGElement>('drawing')
watch(
  drawing,
  (svg) => clock.align(svg?.getAnimations().find((a) => (a as CSSAnimation).animationName?.startsWith('sweep'))),
  { flush: 'post' },
)
const lineWait = computed(() => (props.intro && props.lineAt !== undefined ? clock.wait(props.lineAt) : undefined))

// Tells the page that the long line is showing, so the old scroll cue steps aside (index.vue).
const longLineShown = useState<boolean>('hero-long-line', () => false)
watchEffect(() => (longLineShown.value = !!shapes.value?.line))
onBeforeUnmount(() => (longLineShown.value = false))

const f = (n: number) => n.toFixed(1)
</script>

<template>
  <div ref="root" class="pointer-events-none absolute inset-0 hidden xl:block" aria-hidden="true">
    <svg v-if="shapes" ref="drawing" class="absolute inset-0 h-full w-full" :class="entry.class" :style="entry.style">
      <path data-band="C" :d="shapes.c.d" fill="#B9DDF4" />
      <HeroBandLabel v-if="shapes.c.label" :label="shapes.c.label" color="#10243D" />

      <template v-if="shapes.bends">
        <path data-band="E" :d="shapes.bends.E" fill="#66B1E0" />
        <path data-band="F" :d="shapes.bends.F" fill="#14233A" />
        <path v-if="shapes.bends.G" data-band="G" :d="shapes.bends.G" fill="#6FF0C8" />
        <path data-band="E" :d="shapes.bends.insetE" fill="none" stroke="#FFFFFF" stroke-width="1" />
        <circle :cx="shapes.bends.dotE[0]" :cy="shapes.bends.dotE[1]" r="2.5" fill="#FFFFFF" />
        <!-- Label colours: navy on sky (E) and mint (G), light blue on night (F). -->
        <HeroBandLabel
          v-for="(label, i) in shapes.bends.labels"
          :key="label.text"
          :label="label"
          :color="i === 1 ? '#B9DDF4' : '#10243D'"
        />
      </template>

      <!-- Stripe detail. clipPath: the hatching shows only inside its slanted box, 6 px in from both stripe edges. -->
      <clipPath id="hero-hatch"><path :d="shapes.stripe.clip" /></clipPath>
      <path data-detail="hatch" :d="shapes.stripe.hatch" clip-path="url(#hero-hatch)" stroke="#10243D" stroke-width="4" />
      <text
        data-detail="text"
        :x="f(shapes.stripe.text.x)"
        :y="f(shapes.stripe.text.y)"
        :transform="`rotate(${f(shapes.stripe.text.angle)} ${f(shapes.stripe.text.x)} ${f(shapes.stripe.text.y)})`"
        text-anchor="middle"
        dominant-baseline="central"
        fill="#10243D"
        class="font-mono text-[10px]"
      >
        route origin // 26.12
      </text>
      <path :d="shapes.stripe.ticks" stroke="#10243D" stroke-width="1" />
      <text
        v-for="n in shapes.stripe.numbers"
        :key="n.y"
        data-detail="num"
        :x="f(n.x)"
        :y="n.y"
        text-anchor="end"
        dominant-baseline="central"
        fill="#10243D"
        class="font-mono text-[9px]"
      >
        {{ n.text }}
      </text>

      <HeroLongLine v-if="shapes.line" :line="shapes.line" :at="lineWait" />
    </svg>
  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  /* The same slide as HeroDecor.vue's sweep; its start (animation-delay) is set in the template. */
  .sweep {
    animation: sweep var(--sweep-ms, 600ms) cubic-bezier(0.2, 0.7, 0.3, 1) backwards;
  }
  .fade-late {
    animation: fade-in 200ms ease-out;
  }
}
@keyframes sweep {
  from {
    transform: translateX(70%);
  }
}
@keyframes fade-in {
  from {
    opacity: 0;
  }
}
</style>
