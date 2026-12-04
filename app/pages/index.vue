<script setup lang="ts">
import { projects } from '~/data/projects'
import { globe } from '~/utils/wireframe-shapes'

useSeoMeta({
  title: 'Work | YOUR NAME',
  description: 'Computer engineer working on networks, servers, and websites. Selected projects.',
})

// Load sequence: plays the first time the home page is shown in a visit, not when coming back to it from another page.
// `useState` is a value Nuxt keeps for the whole visit. It is set to true only after the page is on screen (onMounted),
// and `intro` reads it once, so the sequence is not cut off halfway when the value changes.
const introPlayed = useState('home-intro-played', () => false)
const intro = !introPlayed.value
onMounted(() => {
  introPlayed.value = true
})

// Load sequence timing, in milliseconds:
//   0     the page starts white; the role line and micro-text type in, the headline fades in and the ld bar fills (150);
//   0     the sky blue and the globe fade in over SKY_MS;
//   500   the orange stripe sweeps in from the right, bringing the white area with it (SWEEP_AT, over SWEEP_MS);
//   1100  the cards switch on one by one (CARD_START, CARD_GAP apart); each track lights with its card's number chip;
//   2100  the micro-text under the cards types in (LAST_CHIP);
//   2300  the route plate traces itself in (PLATE_AT); the side label, then the scroll cue, follow.
const SKY_MS = 500
const SWEEP_AT = 500
const SWEEP_MS = 600
const CARD_START = SWEEP_AT + SWEEP_MS
const CARD_GAP = 220
const CHIP = 340 // ProjectCard.vue: a card's number chip lights 340 ms after the card itself starts
const LAST_CHIP = CARD_START + (projects.length - 1) * CARD_GAP + CHIP
const PLATE_AT = LAST_CHIP + 200
// Handed to the hero as CSS variables, so the stylesheets below (and HeroDecor.vue) read the same numbers.
const timing = { '--sky-ms': `${SKY_MS}ms`, '--sweep-at': `${SWEEP_AT}ms`, '--sweep-ms': `${SWEEP_MS}ms` }
const late = (ms: number) => (intro ? { '--at': `${ms}ms` } : undefined)

// Route tracks (RouteTracks.vue) need the card list, to measure where each card sits.
// useTemplateRef gives the element that has ref="cardList" in the template below, once it is on the page.
const cardList = useTemplateRef<HTMLElement>('cardList')
const routeColors = projects.map((p) => p.color)
const trackIntro = intro ? projects.map((_, i) => CARD_START + i * CARD_GAP + CHIP) : undefined

// Highlighted card, shared by the micro-text under the cards and the route plate: the card under the mouse or keyboard
// focus; otherwise the page steps through the cards every 2.4 s (only when motion is allowed).
const hovered = ref<number | null>(null)
const idle = ref(0)
const active = computed(() => hovered.value ?? idle.value)
const motion = useMotionOk()
let idleTimer = 0
watch(motion, (on) => {
  clearInterval(idleTimer)
  if (on) {
    idleTimer = window.setInterval(() => {
      if (hovered.value === null) idle.value = (idle.value + 1) % projects.length
    }, 2400)
  }
})
onBeforeUnmount(() => clearInterval(idleTimer))
</script>

<template>
  <!-- overflow-hidden: the globe below reaches past the left edge of the window; this cuts it off there. -->
  <main class="flex min-h-screen flex-col overflow-hidden">
    <!--
      Hero: at least one screen tall (min-h-screen), so the navy section starts below the fold.
      flex-col: the content sits at the top and the route plate fills the space under it.
      xl:pb-16: from 1280px the bottom padding is 64px, which still leaves 25px between the plate and the scroll cue.
      isolate: the hero keeps its own layers (z-10 content) to itself, so the navy section can slide over all of it.
      drift: the slide-over scroll effect (style below).
    -->
    <section class="drift relative isolate flex min-h-screen flex-col overflow-hidden bg-sky px-8 pb-24 pt-28 xl:pb-16" :style="timing">
      <!-- Load sequence: a white cover that fades away, so the page goes from white to sky blue. -->
      <div v-if="intro" class="sky-cover pointer-events-none absolute inset-0 bg-white" aria-hidden="true" />
      <!-- Decorative SVG behind (HeroDecor): white area and orange stripe, which sweep in during the load sequence. -->
      <HeroDecor :intro="intro" />
      <!-- Corner brackets: the same fixed-size brackets as on the other pages (18px from the corners, 30px long),
           so the top-left one frames the name badge instead of running into it on wide screens. -->
      <KitTicks :corners="['top-left', 'top-right', 'bottom-right']" :size="30" :weight="3" :offset="18" />
      <!-- Route tracks in the white area: from the orange stripe to each card. Above HeroDecor, below the content (z-10). -->
      <RouteTracks :cards="cardList" :colors="routeColors" :intro-at="trackIntro" />
      <div class="relative z-10 grid gap-10 md:grid-cols-[minmax(0,1fr)_280px]">
        <div class="max-w-xl">
          <!-- Typed in on first view, like the micro-text (TypeLines.vue); the full text is in the page from the start. -->
          <p class="font-mono text-xs"><TypeLines :play="intro" :lines="['role / network and web operations']" /></p>
          <!-- Michroma is very wide, so it runs smaller than the old title font to keep the headline at about four lines.
               title-fade: on first view the headline fades in (style below). -->
          <h1 class="mt-3 font-display text-2xl font-normal leading-tight text-ink md:text-3xl" :class="{ 'title-fade': intro }">
            Computer engineer for networks, servers, and the sites on them
          </h1>
          <!-- Decorative loading-bar motif; carries no claim. On first view the orange part fills from empty.
               halo (below): the globe's rings stop just short of the letters "ld" instead of running through them. -->
          <div class="mt-5 flex items-center gap-3 font-mono text-xs" aria-hidden="true">
            <span class="halo">ld</span>
            <span class="inline-block h-2 w-32 bg-white"><span class="block h-full w-4/5 bg-accent" :class="{ 'ld-fill': intro }" /></span>
          </div>
          <!-- Decorative micro-text: states no facts, hidden from screen readers. Halo as above, for the globe's rings. -->
          <p class="halo mt-6 font-mono text-[11px] leading-relaxed text-ink/70" aria-hidden="true">
            <TypeLines :play="intro" :lines="[serial(1, 0, 1), 'sys.profile / rev 2026.12', 'node: portfolio_01 | grid: 8 x 12']" />
          </p>
        </div>
        <section ref="cardList" class="grid content-start gap-3" aria-label="Projects">
          <!-- The mouse and keyboard listeners tell the micro-text and the plate which card to highlight. -->
          <ProjectCard
            v-for="(p, i) in projects"
            :key="p.code"
            :code="p.code"
            :title="p.title"
            :summary="p.summary"
            :to="p.study ? `/projects/${p.slug}` : undefined"
            :intro-at="intro ? CARD_START + i * CARD_GAP : undefined"
            @mouseenter="hovered = i"
            @mouseleave="hovered = null"
            @focusin="hovered = i"
            @focusout="hovered = null"
          />
          <!-- Living micro-text (LiveReadout.vue): loader dots, the highlighted card's number, time on the page. -->
          <LiveReadout :active="active" :count="projects.length" :start-at="intro ? LAST_CHIP : undefined" />
        </section>
      </div>
      <!--
        Route plate in the white space under the cards. From 1280px wide, like the route tracks.
        The outer box takes whatever height is left under the cards (flex-1). The plate fills that room, up to its
        full 200px, keeping its 520:200 shape, so the hero still fits one screen on shorter windows.
        plate-room is a "container" (style below): the plate shows only when the room is at least 130px tall,
        the spine label only when it is at least 150px tall (the label is about 142px long).
        Filler F2: a vertical spine label beside the plate. Its right edge lines up with the cards' right edge;
        pr-6 keeps the plate 24px to its left. Decoration only.
      -->
      <div class="relative z-10 hidden flex-1 xl:block">
        <div class="plate-room absolute inset-x-0 bottom-0 top-6">
          <div class="plate-fit flex h-full items-center justify-end">
            <div class="relative h-full max-h-[200px] pr-6">
              <RoutePlate
                class="aspect-[520/200] h-full w-auto"
                :active="active"
                :colors="routeColors"
                :intro-at="intro ? PLATE_AT : undefined"
              />
              <p
                class="spine late pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[9px] uppercase leading-none tracking-[0.15em] text-ink/60 [writing-mode:vertical-rl]"
                :style="late(PLATE_AT)"
                aria-hidden="true"
              >
                route map // 04 lanes
              </p>
            </div>
          </div>
        </div>
      </div>
      <!-- Filler F3: scroll cue at the bottom of the screen, with a small chevron that bobs. Decoration only. -->
      <p
        class="late pointer-events-none absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 font-mono text-[10px] text-ink/70 lg:flex"
        :style="late(PLATE_AT + 600)"
        aria-hidden="true"
      >
        scroll / route areas <span class="cue" />
      </p>
    </section>
    <!--
      Wire globe in the bottom-left corner of the blue hero, so only its top-right quarter shows.
      Its centre sits where the navy band's slanted edge meets the left side of the window:
      the wrapper is a point at left-0, top-10 (40px, the height of that slanted strip), and the globe is centred on it
      (the two translate classes move it back by half its own size). The left half is cut off by the window edge,
      and the bottom half is covered by the navy band, which is drawn on top because it comes later
      in the page and is also positioned (`relative`).
      Size: 720px wide (globe radius 243px). The ld row and the micro-text above have a sky-blue halo around their letters
      (`.halo`), so the rings stop just short of the text.
      drift: moves with the hero during the slide-over scroll effect. globe-in: fades in with the sky on first view.
      Shown from 1024px wide (lg); on narrower screens the headline wraps further down into this corner.
    -->
    <div class="relative flex flex-1 flex-col">
      <div class="drift absolute left-0 top-10 hidden lg:block">
        <div :class="{ 'globe-in': intro }" :style="timing">
          <WireframeObject :shape="globe" class="absolute left-0 top-0 w-[720px] max-w-none -translate-x-1/2 -translate-y-1/2" />
          <!--
            Filler F1: a callout on the globe. Measured from the globe's centre: an orange dot on the globe's edge,
            35 degrees right of straight up (243 x sin 35 = 139 across, 243 x cos 35 = 199 up), a leader line going
            up-right at 45 degrees for 80px and then flat for 36px, and two lines of text. The outer orbit ring is about
            340px from the centre; the text's nearest corner is about 370px away, so no ring runs through the letters.
            The text only states facts about the drawing: one turn takes 60 seconds and it is tilted 22 degrees
            (WireframeObject.vue).
          -->
          <svg class="absolute left-0 top-0 overflow-visible" width="1" height="1" aria-hidden="true">
            <path d="M 139 -199 L 219 -279 H 255" fill="none" stroke="#10243D" stroke-width="1" />
            <circle cx="139" cy="-199" r="3" fill="#FF7A2F" />
          </svg>
          <p
            class="absolute whitespace-nowrap font-mono text-[10px] leading-[14px] text-ink/70"
            style="left: 261px; top: -293px"
            aria-hidden="true"
          >
            obj.01 / wire globe<br />1 turn per 60 s / tilt 22
          </p>
        </div>
      </div>
      <RouteSection class="relative" />
    </div>
  </main>
</template>

<style scoped>
/*
  Halo: eight copies of the text in the hero's sky blue, each nudged 2px in one direction and drawn behind the letters.
  Together they make a thin sky-blue outline around each letter, so lines behind the text stop just short of it.
  Unlike a background box, the halo follows the letters, so the globe stays visible between and around them.
*/
.halo {
  text-shadow:
    -2px 0 #66b1e0,
    2px 0 #66b1e0,
    0 -2px #66b1e0,
    0 2px #66b1e0,
    -1.5px -1.5px #66b1e0,
    1.5px -1.5px #66b1e0,
    -1.5px 1.5px #66b1e0,
    1.5px 1.5px #66b1e0;
}
/* The white cover sits fully transparent when it is not animating (and with reduced motion). */
.sky-cover {
  opacity: 0;
}
/*
  Route plate room. container-type: size makes the box a "container": the rules inside @container below check the
  box's own height (not the window's), so the plate and its label only show when there is room for them.
  visibility, not display: switching display off and on would restart the load-sequence animations inside.
*/
.plate-room {
  container-type: size;
}
.plate-fit,
.spine {
  visibility: hidden;
}
@container (min-height: 130px) {
  .plate-fit {
    visibility: visible;
  }
}
@container (min-height: 150px) {
  .spine {
    visibility: visible;
  }
}
/* Scroll cue chevron: a small square with two borders, turned 45 degrees so it points down. */
.cue {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-right: 1.5px solid currentColor;
  border-bottom: 1.5px solid currentColor;
  transform: translateY(-2px) rotate(45deg);
}

@media (prefers-reduced-motion: no-preference) {
  /* Load sequence: white fades to sky blue; the globe fades in at the same time. */
  .sky-cover {
    animation: fade-out var(--sky-ms) ease-out backwards;
  }
  .globe-in {
    animation: fade-in var(--sky-ms) ease-out backwards;
  }
  /* Headline: fades from invisible to full in 700 ms, starting 150 ms in (with the ld bar), slowing towards the end. */
  .title-fade {
    animation: fade-in 700ms ease-out 150ms backwards;
  }
  /* ld bar: the orange part grows from the left edge to its normal width (4/5 of the track), in one smooth ease-out. */
  .ld-fill {
    transform-origin: left;
    animation: ld-fill 700ms cubic-bezier(0.2, 0.7, 0.3, 1) 150ms backwards;
  }
  /* Side label and scroll cue: hidden until their time (--at), then on in one hard cut. */
  .late {
    animation: hidden-until var(--at, 0ms) step-end;
  }
  /* Scroll cue chevron bobs down and back, 3px, every 1.6 s. */
  .cue {
    animation: bob 1.6s ease-in-out infinite;
  }

  /*
    Slide-over scroll effect. animation-timeline: scroll(root) ties the animation to the page's scroll position
    instead of to time: over the first screen-height of scrolling (animation-range), the hero and the globe move down
    by half that distance (translate 0 50vh). On screen they therefore rise at half speed, while the navy section,
    which is not moved, rises at full speed and slides over them.
    @supports: only in browsers that know scroll timelines; elsewhere the page simply scrolls normally.
    `animation-timeline` must come after the `animation` shorthand, which would otherwise reset it.
  */
  @supports (animation-timeline: scroll()) {
    .drift {
      animation: drift linear both;
      animation-timeline: scroll(root);
      animation-range: 0px 100vh;
    }
  }
}
@keyframes fade-in {
  from {
    opacity: 0;
  }
}
@keyframes fade-out {
  from {
    opacity: 1;
  }
}
@keyframes ld-fill {
  from {
    transform: scaleX(0);
  }
}
@keyframes hidden-until {
  from,
  to {
    opacity: 0;
  }
}
@keyframes bob {
  50% {
    translate: 0 3px;
  }
}
@keyframes drift {
  to {
    translate: 0 50vh;
  }
}
</style>
