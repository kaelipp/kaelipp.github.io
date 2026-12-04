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

// Timing, in milliseconds (option A, "overlapped"): typing (role line and micro-text) starts at 0, the headline fade
// and the ld bar at 150, the cards at 300, 220 apart.
const CARD_START = 300
const CARD_GAP = 220

// Route tracks (RouteTracks.vue) need the card list, to measure where each card sits.
// useTemplateRef gives the element that has ref="cardList" in the template below, once it is on the page.
const cardList = useTemplateRef<HTMLElement>('cardList')
const routeColors = projects.map((p) => p.color)
// Each track lights up with its card's number chip (ProjectCard.vue: 340 ms after the card's own start).
const trackIntro = intro ? projects.map((_, i) => CARD_START + i * CARD_GAP + 340) : undefined
</script>

<template>
  <!-- overflow-hidden: the globe below reaches past the left edge of the window; this cuts it off there. -->
  <main class="flex min-h-screen flex-col overflow-hidden">
    <!-- Hero: decorative SVG behind (HeroDecor), real content in front -->
    <section class="relative overflow-hidden bg-sky px-8 pb-24 pt-28">
      <HeroDecor />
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
          <ProjectCard
            v-for="(p, i) in projects"
            :key="p.code"
            :code="p.code"
            :title="p.title"
            :summary="p.summary"
            :to="p.study ? `/projects/${p.slug}` : undefined"
            :intro-at="intro ? CARD_START + i * CARD_GAP : undefined"
          />
          <p class="text-right font-mono text-[11px] text-ink/70" aria-hidden="true">
            <TypeLines :play="intro" :lines="[`${serial(1, 0, 2)} . . . . . .`, '[ref] 01 / 02 / 03 / 04']" />
          </p>
        </section>
      </div>
    </section>
    <!--
      Wire globe in the bottom-left corner of the blue hero, so only its top-right quarter shows.
      Its centre sits where the navy band's slanted edge meets the left side of the window:
      left-0, and top-10 (40px, the height of that slanted strip). The two translate classes move the globe
      back by half its own size, so that point is its centre. The left half is cut off by the window edge,
      and the bottom half is covered by the navy band, which is drawn on top because it comes later
      in the page and is also positioned (`relative`).
      Size: 720px wide (globe radius 243px). The globe's edge reaches the bottom of the serial text and the
      outer orbit ring reaches the ld row; both rows have a sky-blue halo around their letters (`.halo`, above),
      so the lines stop just short of the text. The headline stays clear.
      Shown from 1024px wide (lg); on narrower screens the headline wraps further down into this corner.
    -->
    <div class="relative flex flex-1 flex-col">
      <WireframeObject :shape="globe" class="absolute left-0 top-10 hidden w-[720px] -translate-x-1/2 -translate-y-1/2 lg:block" />
      <RouteSection class="relative" />
    </div>
  </main>
</template>

<style scoped>
/* ld bar: the orange part grows from the left edge to its normal width (4/5 of the track), in one smooth ease-out. */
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

@media (prefers-reduced-motion: no-preference) {
  /* Headline: fades from invisible to full in 700 ms, starting 150 ms in (with the ld bar), slowing towards the end. */
  .title-fade {
    animation: title-fade 700ms ease-out 150ms backwards;
  }
  .ld-fill {
    transform-origin: left;
    animation: ld-fill 700ms cubic-bezier(0.2, 0.7, 0.3, 1) 150ms backwards;
  }
}
@keyframes title-fade {
  from {
    opacity: 0;
  }
}
@keyframes ld-fill {
  from {
    transform: scaleX(0);
  }
}
</style>
