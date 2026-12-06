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
  title: () => `${project.value!.title} | YOUR NAME`,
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
    <!-- Page corner brackets, top left and top right, like the home page's -->
    <KitTicks corners="top" :size="30" :weight="3" :offset="18" />

    <!-- Case squares: one link per case, the current one larger (CaseSquares.vue). -->
    <CaseSquares :current="project.code" class="mb-4 px-8" />

    <!-- Title bar (CaseBar.vue): number, title, the card's plain line, the previous/next selector. -->
    <CaseBar
      :number="project.code"
      :color="project.color"
      :title="project.title"
      :summary="project.summary"
      :prev="prev"
      :next="next"
      :total="total"
    />

    <!--
      Band area: from the title bar's foot to the closing bar's top. From 1280 px (xl) the band (CaseBand.vue) fills it:
      down the right side, round a bend, along the foot. Its length is this box's height, so the page layout sets it.
      Bottom padding from 1280 px: 56 px between the end of the text and the band's foot, then the 48 px foot.
    -->
    <div class="relative xl:pb-[104px]">
      <CaseBand :color="project.color" :number="project.code" />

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
            <KitTicks />
            <CaseFacts :rows="project.study.spec" class="mb-10" />
            <KitRail class="space-y-8">
              <section v-for="s in project.study.sections" :key="s.heading">
                <KitHeading node>{{ s.heading }}</KitHeading>
                <p v-if="s.text" class="mt-3 text-base leading-relaxed">{{ s.text }}</p>
                <ul v-if="s.items" class="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed">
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

