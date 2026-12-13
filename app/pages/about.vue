<script setup lang="ts">
import { projects } from '~/data/projects'

useSeoMeta({
  title: 'About | Kevin Alif Bagaskara',
  description:
    'Background of a Computer Engineering graduate: network administration, WordPress maintenance, and computer security.',
})

// The road (design D, 2026-12-05): the timeline from 2021 to 2026, one stop per row, oldest first. A stop is either a
// project, shown as its home-page card and linking to its case page, or a plain stop with a short label.
// The lab assistant role is not on the road because its year is not known yet.
const stops: { year: string; slug?: string; text?: string }[] = [
  { year: '2021', text: 'degree starts' },
  { year: '2024', slug: 'wordpress-maintenance' },
  { year: '2024', slug: 'lab assistant' },
  { year: '2025', text: 'degree ends' },
  { year: '2025', slug: 'iot-pentester' },
  { year: '2025 to 2026', slug: 'server-room-internship' },
  { year: '2026', slug: 'site-health-checker' },
]
// Each stop with its project (if any) and its place among the project stops (for the readout under the road).
let n = 0
const road = stops.map((s) => {
  const project = s.slug ? projects.find((p) => p.slug === s.slug) : undefined
  return { ...s, project, index: project ? n++ : -1 }
})
// The project numbers in road order (04, 03, 02, 01), for the readout under the road.
const codes = road.filter((s) => s.project).map((s) => s.project!.code)

// The readout lights the number of the card under the mouse or reached with the Tab key, as on home.
// Mouse only for pointing: a finger also sends "pointer enter", but "pointer leave" only with the next touch elsewhere.
const active = ref<number | null>(null)
function onPointerEnter(i: number, e: PointerEvent) {
  if (i >= 0 && e.pointerType === 'mouse') active.value = i
}
function onFocusIn(i: number) {
  if (i >= 0) active.value = i
}

// Entrance (option A "terminal", chosen 2026-12-06; sketch: sketches/about-entrance.html): the first time About is
// shown in a visit, its parts switch on like the screen of an old computer, in hard cuts, and all is in place by about
// 1.8 s. Coming back to About later in the visit shows it at once. `useState` keeps a value for the whole visit; it is
// set only after the page is on screen, and `entrance` reads it once, as on home (index.vue).
// The moves are in main.css (terminal moves); the decoration's are in AboutDecor.vue. Reduce motion and the header's
// motion switch show everything at once. Times in ms from the moment the page shows:
//   0     role line types (14 ms a character)
//   60    "About" types letter by letter behind an orange block cursor, which blinks twice and goes (style below)
//   200   the paragraph prints line by line
//   260   "ld" types and its track comes on; the orange part fills in 8 steps from 300
//   320   the three micro lines type (10 ms a character)
//   360   the navy bar flickers on; its chevrons light one by one from 560      (AboutDecor.vue)
//   380   education: dot, heading, rule, then its text prints; the rail draws down to 760
//   400   the wire ring builds itself line by line, the orange line last          (AboutDecor.vue)
//   460   bands E, F and G flicker on one after another                          (AboutDecor.vue)
//   480   the stripe's hatching, text, ticks and numbers                         (AboutDecor.vue)
//   540   work, as education
//   600   the contact plate flickers on, then its header, rows, barcode           (ContactPlate.vue)
//   740   the year ruler                                                          (AboutDecor.vue)
//   860   the ring's callout: dot, leader, two lines                              (AboutDecor.vue)
//   1150  the readout under the road types, then ticks as usual (to about 1760)  (LiveReadout.vue)
// The road, its cards, the sky, the stripe and the header do not take part: they are there from the first frame.
const AT = {
  role: 0,
  title: 60,
  desc: 200,
  ld: 260,
  micro: 320,
  bar: 360,
  edu: 380,
  ring: 400,
  bands: 460,
  stripe: 480,
  work: 540,
  plate: 600,
  ruler: 740,
  callout: 860,
  readout: 1150,
}
const aboutPlayed = useState('about-intro-played', () => false)
const entrance = !aboutPlayed.value
onMounted(() => {
  aboutPlayed.value = true
})
// A paragraph's print timing (main.css, t-print): start, time per line, and the most lines it can have (on a phone;
// at 1440 px the three paragraphs take 2, 3 and 6 lines, and the print simply ends early).
const print = (at: number, per: number, lines: number) =>
  entrance ? { '--at': `${at}ms`, '--per': `${per}ms`, '--lines': lines } : undefined

// Contact links. The addresses are added before publishing; until then each row shows "to be added" and is not a link.
const contacts = [
  { label: 'email', href: 'mailto:kalifbagaskara@gmail.com' },
  { label: 'github', href: 'https://github.com/kaelipp/kaelipp.github.io' },
  { label: 'linkedin', href: 'https://github.com/kaelipp' },
]
</script>

<template>
  <main id="content" class="relative">
    <!--
      First screen, at least one screen tall (min-h-screen); taller when its content needs it.
      From 1280 px wide (xl): white left of the orange stripe, sky right of it (the home hero's shapes with the colours
      swapped), the text on white, the road and the contact plate on sky. The decoration (AboutDecor.vue) measures
      this section and draws over the two halves; isolate keeps its layers inside the section.
      Narrower: one column; the text on white, then the road and the plate on a sky-blue band below it.
      pt-36 sm:pt-28: room for the header (two rows on phones), as on home.
    -->
    <section class="relative isolate min-h-screen overflow-hidden bg-white px-8 pt-36 sm:pt-28 xl:pb-16">
      <!-- The entrance's timer (style below): an empty box whose invisible animation starts with the page's others, so
           the decoration, drawn later by script, can count from the same 0 ms (useIntroClock.ts). -->
      <div v-if="entrance" data-intro-zero class="intro-zero absolute" aria-hidden="true" />
      <!-- Sky and stripe, stretched over the section (the same corner points as home's HeroDecor.vue), so they are in
           the page's HTML before any script runs. -->
      <svg
        class="pointer-events-none absolute inset-0 hidden h-full w-full xl:block"
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polygon points="640,0 1000,0 1000,600 380,600" fill="#66B1E0" />
        <polygon points="610,0 650,0 390,600 350,600" fill="#FF7A2F" />
      </svg>
      <AboutDecor :intro-at="entrance ? AT : undefined" />
      <KitTicks corners="top" :size="30" :weight="3" :offset="18" />

      <div class="relative z-10 grid grid-cols-[minmax(0,1fr)] gap-12 xl:grid-cols-[minmax(0,1fr)_448px] xl:gap-8">
        <!--
          Text column, in 15 px type on 22 px lines (the size in the approved drawing).
          xl:pb-[234px] keeps room under the text for the navy bar and the wire ring (AboutDecor.vue): with the section's
          64 px it puts the ring at least 22 px under the bar and its callout at least 49 px under the text.
          From 1280 px the column's width grows with the window (half the window width less 176 px: 464 px at 1280,
          544 px at 1440, at most 576 px), which keeps the text clear of the slanted stripe.
        -->
        <div class="xl:pb-[234px]">
          <div data-about="text" class="max-w-xl xl:max-w-[clamp(29rem,50vw_-_176px,36rem)]">
            <p class="font-mono text-xs">
              <TypeLines :play="entrance" :start="AT.role" :ms-per-char="14" :lines="['profile / education and work']" />
            </p>
            <h1
              class="relative mt-3 font-display text-2xl font-normal leading-tight text-ink md:text-3xl"
              :class="{ 'title-type': entrance }"
            >About</h1
            >
            <p
              class="mt-3 max-w-[30rem] text-[15px] leading-[22px]"
              :class="{ 't-print': entrance }"
              :style="print(AT.desc, 110, 4)"
            >
              Background of a Computer Engineering graduate: network administration, WordPress maintenance, and computer
              security.
            </p>
            <!-- Loading-bar motif and micro-text, as on home. Decoration only: they state no facts about the person. -->
            <div class="mt-5 flex items-center gap-3 font-mono text-xs" aria-hidden="true">
              <span :class="{ 't-type': entrance }" :style="entrance ? { '--at': `${AT.ld}ms`, '--n': 2, '--ms': '30ms' } : undefined"
                >ld</span
              >
              <span
                class="inline-block h-2 w-32 bg-chip"
                :class="{ 't-on': entrance }"
                :style="entrance ? { '--at': `${AT.ld}ms` } : undefined"
                ><span
                  class="block h-full w-4/5 bg-accent"
                  :class="{ 't-fill-x': entrance }"
                  :style="entrance ? { '--at': `${AT.ld + 40}ms`, '--dur': '320ms', '--steps': 8 } : undefined"
              /></span>
            </div>
            <p class="mt-5 font-mono text-[11px] leading-4 text-ink/70" aria-hidden="true">
              <TypeLines
                :play="entrance"
                :start="AT.micro"
                :ms-per-char="10"
                :lines="[serial(2), 'sys.profile / rev 2026.12', 'node: about_02 | grid: 8 x 12']"
              />
            </p>
            <!-- The rail runs down the left side with a dot at each heading. Wording from the resume; the user edits it. -->
            <KitRail class="mt-8 space-y-6" :intro-at="entrance ? AT.edu : undefined">
              <section>
                <KitHeading node :intro-at="entrance ? AT.edu : undefined">education</KitHeading>
                <p class="mt-3 text-[15px] leading-[22px]" :class="{ 't-print': entrance }" :style="print(AT.edu + 60, 100, 5)">
                  Bachelor of Computer Engineering (2021 to 2025), with coursework in computer security, network
                  engineering, and operating systems.
                </p>
              </section>
              <section>
                <KitHeading node :intro-at="entrance ? AT.work : undefined">work</KitHeading>
                <p class="mt-3 text-[15px] leading-[22px]" :class="{ 't-print': entrance }" :style="print(AT.work + 60, 90, 12)">
                  <NuxtLink to="/projects/server-room-internship" class="underline underline-offset-2"
                    >Network administrator intern</NuxtLink
                  >
                  (2025 to 2026): server-room monitoring, routine equipment inspections, and camera operation and
                  equipment installation at events. Before that, a
                  <NuxtLink to="/projects/wordpress-maintenance" class="underline underline-offset-2"
                    >2024 remote contract</NuxtLink
                  >
                  maintaining a company website in WordPress, and a lab assistant role teaching a Computer Systems
                  Security course.
                </p>
              </section>
            </KitRail>
          </div>
        </div>

        <!-- Road and contact plate. Narrower than 1280 px: a sky-blue band across the full width (-mx-8 undoes the
             section's side padding), with the road and plate in the same 448 px column as on wide screens. -->
        <div class="-mx-8 bg-sky px-8 pb-16 pt-12 xl:mx-0 xl:bg-transparent xl:px-0 xl:pb-12">
          <div class="max-w-[28rem]">
            <h2 class="sr-only">Timeline</h2>
            <!--
            One row per stop: the year, then the card or plain label in its cell. From 1280 px the year sits right-aligned
            83 px left of the cards, which leaves room for the track's spine and the squares (AboutDecor.vue).
          -->
            <ol data-about="road" class="grid gap-3">
              <li
                v-for="s in road"
                :key="s.slug ?? s.text"
                data-about="stop"
                :data-color="s.project?.color"
                class="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center xl:grid-cols-[minmax(0,1fr)_280px]"
                @pointerenter="onPointerEnter(s.index, $event)"
                @pointerleave="active = null"
                @focusin="onFocusIn(s.index)"
                @focusout="active = null"
              >
                <span class="font-mono text-[11px] xl:pr-[83px] xl:text-right">{{ s.year }}</span>
                <div data-about="cell">
                  <!-- origin-left: the card grows (under the mouse, 4%) from its left edge, where the road's square
                       joins it, so the 6 px gap to the square stays. From the middle it ended 0.4 px from the square. -->
                  <ProjectCard
                    v-if="s.project"
                    class="origin-left"
                    :code="s.project.code"
                    :title="s.project.title"
                    :summary="s.project.summary"
                    :to="s.project.study ? `/projects/${s.project.slug}` : undefined"
                  />
                  <span v-else class="inline-block rounded bg-white px-2 font-mono text-[11px] leading-[22px]">{{
                    s.text
                  }}</span>
                </div>
              </li>
            </ol>
            <!-- Living micro-text, as under home's cards: loader dots, the pointed card's number, time on the page. -->
            <LiveReadout
              class="mt-3"
              :active="active"
              :count="codes.length"
              :section="2"
              :codes="codes"
              :start-at="entrance ? AT.readout : undefined"
              :ms-per-char="10"
            />
            <ContactPlate
              data-about="plate"
              class="ml-auto mt-10 max-w-[400px]"
              :contacts="contacts"
              :intro-at="entrance ? AT.plate : undefined"
            />
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
/*
  "About" types letter by letter, 70 ms a letter from 60 ms, with no script. The cursor is an orange block (::after),
  0.62 em wide, that stands where the next letter goes, as on a terminal; the mask (clip-path) uncovers the title up to
  the cursor's right edge, so the letter under the cursor is hidden by it. Each letter, the cursor and the mask's edge
  jump one letter on. The letter ends are measured in Michroma, in em (font sizes), so they hold at every title size:
  A 1.063, Ab 1.863, Abo 2.645, Abou 3.427, About 4.06.
  After the last letter the cursor blinks twice and goes: on to 450 ms after its start, off 450 to 540, on to 630,
  off to 680, on to 730, then gone.
*/
@media (prefers-reduced-motion: no-preference) {
  .intro-zero {
    animation: intro-zero 60s linear;
  }
  .title-type {
    animation: title-type 350ms step-end 60ms backwards;
  }
  .title-type::after {
    content: '';
    position: absolute;
    left: 0;
    top: 0.17em;
    width: 0.62em;
    height: 0.86em;
    background: #ff7a2f;
    opacity: 0;
    animation: title-cursor 730ms step-end 60ms backwards;
  }
}
@keyframes title-type {
  0% {
    clip-path: inset(-4px calc(100% - 0.62em) -4px 0);
  }
  20% {
    clip-path: inset(-4px calc(100% - 1.683em) -4px 0);
  }
  40% {
    clip-path: inset(-4px calc(100% - 2.483em) -4px 0);
  }
  60% {
    clip-path: inset(-4px calc(100% - 3.265em) -4px 0);
  }
  80% {
    clip-path: inset(-4px calc(100% - 4.047em) -4px 0);
  }
  100% {
    clip-path: inset(-4px);
  }
}
/* Offsets in 730 ms: 70 ms = 9.59%, 140 = 19.18%, 210 = 28.77%, 280 = 38.36%, 350 = 47.95%, 450 = 61.64%,
   540 = 73.97%, 630 = 86.3%, 680 = 93.15%. */
@keyframes title-cursor {
  0% {
    opacity: 1;
    transform: translateX(0);
  }
  9.59% {
    transform: translateX(1.063em);
  }
  19.18% {
    transform: translateX(1.863em);
  }
  28.77% {
    transform: translateX(2.645em);
  }
  38.36% {
    transform: translateX(3.427em);
  }
  47.95% {
    transform: translateX(4.06em);
  }
  61.64% {
    opacity: 0;
  }
  73.97% {
    opacity: 1;
  }
  86.3% {
    opacity: 0;
  }
  93.15% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateX(4.06em);
  }
}
@keyframes intro-zero {
  to {
    visibility: visible;
  }
}
</style>
