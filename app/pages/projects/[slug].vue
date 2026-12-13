<script setup lang="ts">
import { projects } from '~/data/projects'

// The file name [slug].vue makes one page for every /projects/<something> address.
// useRoute().params.slug holds the "<something>" part; find the project whose slug matches.
// The four case pages share this one page on screen (casePageKey in utils/case-slide.ts): going from one case to
// another changes the address while the page stays. So everything below is `computed`: it is worked out again from
// the address whenever the address changes, and the page shows the new case.
const route = useRoute()
const project = computed(() => projects.find((p) => p.slug === route.params.slug && p.study))

// An address with no case page shows the not-found page. (Such an address always gets a page of its own, so this check
// when the page is first set up is enough.)
if (!project.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}

// The window title and the description follow the case on screen (functions, so they are read again on each change).
useSeoMeta({
  title: () => `${project.value!.title} | Kevin Alif Bagaskara`,
  description: () => project.value!.study!.meta,
})

// Previous and next project for the title bar's selector and the closing bar. It wraps around: after the last comes
// the first.
const withPages = projects.filter((p) => p.study)
const at = computed(() => withPages.indexOf(project.value!))
const prev = computed(() => withPages[(at.value - 1 + withPages.length) % withPages.length]!)
const next = computed(() => withPages[(at.value + 1) % withPages.length]!)

// Number of cases, for "case NN / 04" in the title bar.
const total = String(projects.length).padStart(2, '0')

// The line drawing for this case, one component per case (components/CaseDrawing*.vue). Each name is written out in
// full: Nuxt finds the component from the written name when it builds the site.
const drawings: Record<string, ReturnType<typeof resolveComponent>> = {
  'site-health-checker': resolveComponent('CaseDrawingRun'),
  'server-room-internship': resolveComponent('CaseDrawingRack'),
  'iot-pentester': resolveComponent('CaseDrawingDevice'),
  'wordpress-maintenance': resolveComponent('CaseDrawingArticle'),
}
const drawing = computed(() => drawings[project.value!.slug])

// Entrance (option B "plotter", chosen 2026-12-10; sketch: sketches/case-entrance.html): the first time a case page is
// shown in a visit (from home, About or a fresh load), the page is drafted like a technical drawing and the case's
// drawing is plotted by a pen; everything is in place by about 2 s. Later case pages in the visit, and moving from one
// case to the next (the slide, utils/case-slide.ts), show at once. `useState` keeps a value for the whole visit; it is
// set only after the page is on screen, and `entrance` starts from it, as on About.
// The moves are in main.css (plotter moves); the pen is utils/case-plot.ts. Reduce motion and the header's motion
// switch show everything at once. Times in ms from the moment the page shows:
//   0     the squares and the page's corner brackets fade in; the title bar slides in from the left   (CaseBar.vue)
//   100   the long line and its label are wiped in from the left; its number and marker fade in at 600
//                                                                                                   (CaseLongLine.vue)
//   200   the bar's end piece and number; the title is wiped in from 260, its plain line from 360      (CaseBar.vue)
//   200   an orange line traces the panel's frame (to 800) over its dot grid; the stripes sweep up from 300
//                                                                                                      (CasePanel.vue)
//   200   the text column's corner ticks fade in
//   240   the facts rows are wiped in one after another                                                (CaseFacts.vue)
//   300   the band is wiped in from the top; its dots follow                                           (CaseBand.vue)
//   300   the outline number behind the text fades in (400 ms)
//   420   the title bar's selector fades in
//   500   the panel's caption slides in
//   520   the rail is drawn down (900 ms)
//   560   the sections, 220 ms apart: dot and heading, the rule drawn out, then the text rises 6 px
//   560   the pen plots the drawing (800 ms), then the labels: dot, leader, text (to about 2030)  (utils/case-plot.ts)
//   700   the panel's border and corner ticks show; result cells, where a case has them, slide up and fill in
//         from 1000                                                                                   (CaseCells.vue)
// The header and the closing bar do not take part: the header is the same on every page, and the closing bar is below
// the first screen.
const AT = {
  squares: 0,
  pageTicks: 0,
  bar: 0,
  line: 100,
  panel: 200,
  columnTicks: 200,
  facts: 240,
  band: 300,
  number: 300,
  rail: 520,
  sections: 560,
}
const SECTION_GAP = 220
// The entrance is over by then (the last label has typed); after that the parts carry no entrance classes.
const END_MS = 2200

const casePlayed = useState('case-intro-played', () => false)
const entrance = ref(!casePlayed.value)
const clock = useIntroClock()
let stopTimer = 0
onMounted(() => {
  casePlayed.value = true
  if (!entrance.value) return
  const left = END_MS - clock.elapsed()
  if (left <= 0) entrance.value = false
  else stopTimer = window.setTimeout(() => (entrance.value = false), left)
})
onBeforeUnmount(() => clearTimeout(stopTimer))
// Moving to another case ends the entrance at once: the new case's words and drawing are put into the same page, and
// with the classes still on they would play their entrance again inside the slide.
watch(
  () => route.params.slug,
  () => (entrance.value = false),
)
// The header's motion switch turned off: the entrance ends too (everything shows at once), so turning motion back on
// does not start the moves over.
watch(useMotionOff(), (off) => {
  if (off) entrance.value = false
})
// A part's start, or nothing when there is no entrance (the component then shows it as it is).
const startAt = (ms: number) => (entrance.value ? ms : undefined)
// A section's text: rises 6 px into place, 120 ms after its heading (400 ms).
const textIn = (i: number) =>
  entrance.value ? { '--at': `${AT.sections + i * SECTION_GAP + 120}ms`, '--dy': '6px', '--dur': '400ms' } : undefined
</script>

<template>
  <main v-if="project?.study" id="content" tabindex="-1" class="relative overflow-x-clip pb-16 pt-28 sm:pt-[76px]">
    <!--
      Top padding (on this <main>): room for the header (two rows on phones, one from 640 px) before the case squares.
      Comments stay inside <main>: a page needs one root element for the white page change (utils/page-sheet.ts).
      tabindex="-1": a script may put keyboard focus here (after the closing bar's previous/next links, see
      plugins/case-slide.client.ts), but the Tab key never stops on it.
      Between two cases, the parts marked data-slide slide out and back in; everything else stays (utils/case-slide.ts).
      overflow-x-clip: mid-slide, a part 28 px to the side may poke past the page edge (on phones, the text block's
      corner ticks do); clip cuts it off there, so the page never scrolls sideways. Unlike "hidden" it makes no scroll
      box, so the drawing panel can still stay in view while the text scrolls (sticky).
    -->
    <!-- The entrance's timer: an empty box whose invisible animation starts with the page's other animations, so the
         pen, started later by script, can count from the same 0 ms (useIntroClock.ts). Style below. -->
    <div v-if="entrance" data-intro-zero class="intro-zero absolute" aria-hidden="true" />

    <!-- Page corner brackets, top left and top right, like the home page's -->
    <KitTicks corners="top" :size="30" :weight="3" :offset="18" :intro-at="startAt(AT.pageTicks)" />

    <!-- Case squares: one link per case, the current one larger (CaseSquares.vue). From 1024 px the long line runs on
         from them to the right margin, 24 px after the last square (CaseLongLine.vue). -->
    <div class="mb-4 flex items-center gap-6 px-8">
      <CaseSquares :current="project.code" :intro-at="startAt(AT.squares)" />
      <CaseLongLine class="hidden flex-1 lg:block" :number="project.code" :total="total" :intro-at="startAt(AT.line)" />
    </div>

    <!-- Title bar (CaseBar.vue): number, title, the card's plain line, the previous/next selector. -->
    <CaseBar
      :number="project.code"
      :color="project.color"
      :title="project.title"
      :summary="project.summary"
      :prev="prev"
      :next="next"
      :total="total"
      :intro-at="startAt(AT.bar)"
    />

    <!--
      Band area: from the title bar's foot to the closing bar's top. From 1280 px (xl) the band (CaseBand.vue) fills it:
      down the right side, round a bend, along the foot. Its length is this box's height, so the page layout sets it.
      Bottom padding from 1280 px: 56 px between the end of the text and the band's foot, then the 48 px foot.
    -->
    <div class="relative xl:pb-[104px]">
      <CaseBand :color="project.color" :number="project.code" :intro-at="startAt(AT.band)" />

      <!--
        Below the bar. From 1024px (lg): text column on the left, drawing panel on the right.
        Narrower screens: one column; the drawing panel comes first, before the facts and the text.
        Right padding from 1280 px: 96 px = the 32 px page margin, the band's 48 px and a 16 px gap before the panel.
      -->
      <div class="flex flex-col gap-10 px-8 pt-14 lg:grid lg:grid-cols-[minmax(0,32rem)_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] xl:gap-20 xl:pr-24">
        <div data-slide="1">
          <!--
            Facts list, then the sections. Corner ticks frame the block; the rail runs down the sections' left side with
            a dot at each heading.
          -->
          <div class="relative">
            <!--
              Outline number (chosen 2026-12-11; sketch: sketches/case-fill.html): the case number again, very large, a
              thin white outline behind the text, like the big numbers on the reference posters. From 1024 px only.
              Its box runs from the bar's foot (56 px above this block) to the drawing panel's foot (the panel's own
              height below the block's top, the same formula as the panel's), and from the page's left edge (32 px out)
              to the middle of the gap before the panel; the number stands on the box's foot and the box cuts it.
              -z-10: behind the text, in front of the page's sky. It slides with the text between cases.
              The box is a <div>: an <svg> placed by its edges alone keeps its own default size (300 x 150 px).
            -->
            <div
              class="pointer-events-none absolute -z-10 hidden lg:-right-6 lg:-top-14 lg:left-[-2rem] lg:block lg:h-[calc(100vh-23rem+3.5rem)] xl:-right-10 xl:h-[calc(100vh-19.5rem+3.5rem)]"
              :class="{ 'p-fade': entrance }"
              :style="entrance ? { '--at': `${AT.number}ms`, '--dur': '400ms' } : undefined"
              aria-hidden="true"
            >
              <svg class="h-full w-full">
                <!-- y="100%": the number's baseline on the box's foot. -->
                <text
                  x="-24"
                  y="100%"
                  class="font-display text-[22rem] xl:text-[25rem]"
                  fill="none"
                  stroke="#FFFFFF"
                  stroke-opacity="0.6"
                  stroke-width="1.5"
                >{{ project.code }}</text>
              </svg>
            </div>
            <KitTicks :intro-at="startAt(AT.columnTicks)" />
            <CaseFacts :rows="project.study.spec" class="mb-10" :intro-at="startAt(AT.facts)" />
            <KitRail class="space-y-8" look="plot" :intro-at="startAt(AT.rail)">
              <section v-for="(s, i) in project.study.sections" :key="s.heading">
                <KitHeading node look="plot" :intro-at="startAt(AT.sections + i * SECTION_GAP)">{{ s.heading }}</KitHeading>
                <p v-if="s.text" class="mt-3 text-base leading-relaxed" :class="{ 'p-rise': entrance }" :style="textIn(i)">{{ s.text }}</p>
                <ul
                  v-if="s.items"
                  class="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed"
                  :class="{ 'p-rise': entrance }"
                  :style="textIn(i)"
                >
                  <li v-for="item in s.items" :key="item">{{ item }}</li>
                </ul>
              </section>
            </KitRail>
          </div>
        </div>

        <!--
          Drawing panel (CasePanel.vue). From 1024px it stays in view while the text scrolls (sticky, 112 px from the top)
          and its height is what the window has left below the bar on first view, so it is fully in view from the start
          and never taller than the window. The bar is one row from 1280px and taller below that, hence two heights.
        -->
        <div class="order-first lg:sticky lg:top-28 lg:order-none lg:flex lg:h-[calc(100vh-23rem)] lg:flex-col lg:self-start xl:h-[calc(100vh-19.5rem)]">
          <CasePanel
            :code="project.code"
            :caption="project.study.figure.caption"
            :color="project.color"
            :figures="project.study.figures"
            :intro-at="startAt(AT.panel)"
            class="lg:h-full"
          >
            <component :is="drawing" :alt="project.study.figure.alt" />
          </CasePanel>
        </div>
      </div>
    </div>

    <!--
      Closing bar (CaseClose.vue): below both columns, across the page width; the page ends 64 px under it.
      From 1280 px it sits right under the band's foot (no top margin), which takes the place of its navy rule.
    -->
    <CaseClose :prev="prev" :next="next" class="mt-16 px-8 xl:mt-0" />
  </main>
</template>

<style scoped>
/* The entrance's timer (see the template): an animation that changes nothing, as on home and About. */
@media (prefers-reduced-motion: no-preference) {
  .intro-zero {
    animation: intro-zero 60s linear;
  }
}
@keyframes intro-zero {
  to {
    visibility: visible;
  }
}
</style>

