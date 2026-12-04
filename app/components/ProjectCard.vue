<script setup lang="ts">
// "props" are the inputs a parent passes in: <ProjectCard code="01" title="..." summary="..." />
// `to` is optional (the "?"): when a project has a case-study page, the card becomes a link to it.
// `introAt` is optional too: when set, the card switches on like an old neon sign, starting that many milliseconds after page load.
const props = defineProps<{
  code: string
  title: string
  summary: string
  to?: string
  introAt?: number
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
    :class="{ 'card--link': to, intro: introAt !== undefined }"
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
      class="card-text underline decoration-2 underline-offset-2 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
    >{{ title }}</NuxtLink>
    <span v-else class="card-text">{{ title }}</span>
    <p class="card-text summary mt-1 text-xs text-ink/80">{{ summary }}</p>
  </article>
</template>

<style scoped>
/*
  Hover with the mouse, or reach the link with the Tab key (:focus-within):
  the card grows by 4%, turns navy with white text, and the orange number chip turns white.
  `transform: scale` grows the card without pushing the cards around it.
*/
.card--link:hover,
.card--link:focus-within {
  transform: scale(1.04);
  background: #10243d;
  color: #fff;
}
.card--link:hover .chip,
.card--link:focus-within .chip {
  background: #fff;
}
.card--link:hover .summary,
.card--link:focus-within .summary {
  color: #e6f2fb;
}

@media (prefers-reduced-motion: no-preference) {
  /* Only the growth is animated; the colours switch in one hard cut. */
  .card--link {
    transition: transform 120ms ease-out;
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
