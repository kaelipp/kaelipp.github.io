<script setup lang="ts">
// "props" are the inputs a parent passes in: <ProjectCard code="01" title="..." summary="..." />
// `to` is optional (the "?"): when a project has a case-study page, the card becomes a link to it.
// `introAt` is optional too: when set, the card switches on like an old neon sign, starting that many milliseconds after page load.
// `open`: the card is highlighted (under the mouse, reached with the Tab key, or on a phone the card in the middle of
// the screen). The page decides; the card then makes room under its title and the summary fades in.
const props = defineProps<{
  code: string
  title: string
  summary: string
  to?: string
  introAt?: number
  open?: boolean
}>()

// Neon order: the outline flickers first, the number chip switches on 340 ms later, the text 120 ms after that.
const introStyle = computed(() =>
  props.introAt === undefined
    ? undefined
    : { '--at': `${props.introAt}ms`, '--chip-at': `${props.introAt + 340}ms`, '--text-at': `${props.introAt + 460}ms` },
)
</script>

<template>
  <!--
    `card--link` is added only when the card has a page to open; it switches on the hover style below.
    `intro` is added only while the page plays its load sequence.
  -->
  <article
    class="relative rounded-lg border-2 border-ink bg-white p-3 text-sm"
    :class="{ 'card--link': to, intro: introAt !== undefined, open }"
    :style="introStyle"
  >
    <!-- text-ink is set on the chip itself so the number stays navy when the card text turns white on hover. -->
    <span class="chip mr-1.5 rounded bg-accent px-1.5 py-0.5 font-mono text-xs text-ink">{{ code }}</span>
    <!--
      Stretched link: the `after:` classes give the link an invisible layer that covers the whole card,
      so the whole card is clickable while a screen reader still reads only the title as the link name.
    -->
    <NuxtLink
      v-if="to"
      :to="to"
      class="card-text underline decoration-2 underline-offset-2 after:absolute after:inset-0 after:content-[''] focus-visible:shadow-none focus-visible:outline-none"
    >{{ title }}</NuxtLink>
    <span v-else class="card-text">{{ title }}</span>
    <!--
      Drawer: a one-row grid whose row is 0 tall when closed and as tall as the summary when open (style below).
      The summary stays in the page when closed (only squeezed to no height and transparent), so screen readers
      still read it.
    -->
    <div class="drawer">
      <div class="min-h-0 overflow-hidden">
        <p class="card-text summary mt-1 text-xs text-ink/80">{{ summary }}</p>
      </div>
    </div>
  </article>
</template>

<style scoped>
/*
  Hover with the mouse, or reach the link with the Tab key (:focus-within):
  the card grows by 4%, turns navy with white text, and the orange number chip turns white.
  `transform: scale` grows the card without pushing the cards around it.
  @media (hover: hover): the mouse look only on devices with a real pointer. On a phone a tap counts as hover, and the
  phone can keep that look after the finger lifts; there the press look below is the feedback instead.
*/
.card--link:focus-within {
  transform: scale(1.04);
  background: #10243d;
  color: #fff;
}
.card--link:focus-within .chip {
  background: #fff;
}
.card--link:focus-within .summary {
  color: #e6f2fb;
}
@media (hover: hover) {
  .card--link:hover {
    transform: scale(1.04);
    background: #10243d;
    color: #fff;
  }
  .card--link:hover .chip {
    background: #fff;
  }
  .card--link:hover .summary {
    color: #e6f2fb;
  }
}
/*
  Press: while the mouse button or finger is down, the card settles back from 4% to 2% bigger, in navy, so the click
  is seen to arrive. On a phone, where there is no hover look, this is what a tap shows.
  (These rules come after the hover rules on purpose: with equal weight, the later rule wins.)
*/
.card--link:active {
  transform: scale(1.02);
  background: #10243d;
  color: #fff;
}
.card--link:active .chip {
  background: #fff;
}
.card--link:active .summary {
  color: #e6f2fb;
}
/*
  Keyboard focus: the same outline as everywhere else on the site (main.css), drawn around the whole card,
  because the link inside it is stretched over the card.
*/
.card--link:has(:focus-visible) {
  outline: 3px solid #10243d;
  outline-offset: 2px;
  box-shadow: 0 0 0 2px #fff;
}

/*
  Summary drawer. A grid row set to 0fr takes no height; 1fr takes the summary's full height. Unlike a fixed
  height, this works for a summary of any length. The cards below are pushed down while it opens.
*/
.drawer {
  display: grid;
  grid-template-rows: 0fr;
}
.open .drawer {
  grid-template-rows: 1fr;
}
.summary {
  opacity: 0;
}
.open .summary {
  opacity: 1;
}

@media (prefers-reduced-motion: no-preference) {
  /* Only the growth is animated; the colours switch in one hard cut. --ease-out: the site's one curve (main.css). */
  .card--link {
    transition: transform 120ms var(--ease-out);
  }
  /*
    Opening: the room opens over 200 ms, then the summary fades in over 200 ms (180 ms delay).
    Closing: the summary fades out at once while the room closes.
    The room keeper under the cards (index.vue) uses the same 200 ms and curve, so the card list keeps one height.
  */
  .drawer {
    transition: grid-template-rows 200ms var(--ease-out);
  }
  .summary {
    transition: opacity 120ms var(--ease-out);
  }
  .open .summary {
    transition: opacity 200ms var(--ease-out) 180ms;
  }

  /*
    Load sequence, in hard cuts (step-end: each value holds until the next, no fading).
    `backwards` keeps each part in its first, hidden state while it waits for its start time.
    The text stays in the page the whole time; only its visibility changes.
  */
  .intro {
    animation: neon-box 320ms step-end var(--at) backwards;
  }
  .intro .chip {
    animation: hidden-until var(--chip-at) step-end;
  }
  .intro .card-text {
    animation: hidden-until var(--text-at) step-end;
  }
}

/*
  The box (outline and white fill together): on, off, on, off, on (stays on) within 320 ms, like a sign tube catching.
  The fill matters on phones, where the cards sit on sky blue; on desktop they sit on white, so only the outline shows.
*/
@keyframes neon-box {
  0% {
    border-color: transparent;
    background-color: transparent;
  }
  15% {
    border-color: #10243d;
    background-color: #fff;
  }
  30% {
    border-color: transparent;
    background-color: transparent;
  }
  55% {
    border-color: #10243d;
    background-color: #fff;
  }
  65% {
    border-color: transparent;
    background-color: transparent;
  }
  80%,
  100% {
    border-color: #10243d;
    background-color: #fff;
  }
}

/* Invisible for the whole run of the animation (its duration is the start time), then back to normal. */
@keyframes hidden-until {
  from,
  to {
    opacity: 0;
  }
}
</style>
