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

// Timing, in milliseconds (option A, "overlapped"): typing starts at 0, the ld bar at 150, the cards at 300, 220 apart.
const CARD_START = 300
const CARD_GAP = 220
</script>

<template>
  <!-- overflow-hidden: the globe below reaches past the left edge of the window; this cuts it off there. -->
  <main class="flex min-h-screen flex-col overflow-hidden">
    <!-- Hero: decorative SVG behind (HeroDecor), real content in front -->
    <section class="relative overflow-hidden bg-sky px-8 pb-24 pt-28">
      <HeroDecor />
      <div class="relative z-10 grid gap-10 md:grid-cols-[minmax(0,1fr)_280px]">
        <div class="max-w-xl">
          <p class="font-mono text-xs">role / network and web operations</p>
          <!-- Michroma is very wide, so it runs smaller than the old title font to keep the headline at about four lines. -->
          <h1 class="mt-3 font-display text-2xl font-normal leading-tight text-ink md:text-3xl">
            Computer engineer for networks, servers, and the sites on them
          </h1>
          <!-- Decorative loading-bar motif; carries no claim. On first view the orange part fills from empty.
               w-fit bg-sky: a sky patch exactly as wide as the row, so the globe's rings pass behind "ld", not through it. -->
          <div class="mt-5 flex w-fit items-center gap-3 bg-sky font-mono text-xs" aria-hidden="true">
            <span>ld</span>
            <span class="inline-block h-2 w-32 bg-white"><span class="block h-full w-4/5 bg-accent" :class="{ 'ld-fill': intro }" /></span>
          </div>
          <!-- Decorative micro-text: states no facts, hidden from screen readers. Sky patch as above, for the globe's rings. -->
          <p class="mt-6 w-fit bg-sky font-mono text-[11px] leading-relaxed text-ink/70" aria-hidden="true">
            <TypeLines :play="intro" :lines="[serial(1, 0, 1), 'sys.profile / rev 2026.12', 'node: portfolio_01 | grid: 8 x 12']" />
          </p>
        </div>
        <section class="grid content-start gap-3" aria-label="Projects">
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
      outer orbit ring reaches the ld row; both rows have a sky patch behind them (above), so the lines pass
      behind the text. The headline stays clear.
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
@media (prefers-reduced-motion: no-preference) {
  .ld-fill {
    transform-origin: left;
    animation: ld-fill 700ms cubic-bezier(0.2, 0.7, 0.3, 1) 150ms backwards;
  }
}
@keyframes ld-fill {
  from {
    transform: scaleX(0);
  }
}
</style>
