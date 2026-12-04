<script setup lang="ts">
// Typewriter reveal for short monospace lines.
// The full text is in the page's HTML from the start; a mask (clip-path) uncovers it one character per step.
// Screen readers, search engines and the health checker therefore always see all of it; only the look is animated.
// Lines type one after another. `start` is the wait before the first line, in milliseconds.
const props = withDefaults(
  defineProps<{
    lines: string[]
    /** false: show the lines at once, with no typing. */
    play?: boolean
    start?: number
    msPerChar?: number
  }>(),
  { play: true, start: 0, msPerChar: 20 },
)

// Each line gets its length (--n) and its start time (--d); the CSS below turns these into the animation.
const timed = computed(() => {
  let at = props.start
  return props.lines.map((text) => {
    const style = { '--n': text.length, '--d': `${at}ms`, '--ms': `${props.msPerChar}ms` }
    at += text.length * props.msPerChar
    return { text, style }
  })
})
</script>

<template>
  <template v-for="(line, i) in timed" :key="i">
    <span class="line" :class="{ typing: play }" :style="line.style">{{ line.text }}</span><br v-if="i < timed.length - 1" />
  </template>
</template>

<style scoped>
/* inline-block + nowrap: each line is exactly as wide as its characters, so one step of the mask = one character. */
.line {
  display: inline-block;
  white-space: nowrap;
}

/* steps(n): the mask jumps once per character instead of sliding. No animation when the visitor asks for reduced motion. */
@media (prefers-reduced-motion: no-preference) {
  .typing {
    animation: type calc(var(--n) * var(--ms)) steps(var(--n), end) var(--d) backwards;
  }
}

/* inset(0 100% 0 0) hides everything from the right edge in; inset(0) shows the whole line. */
@keyframes type {
  from {
    clip-path: inset(0 100% 0 0);
  }
  to {
    clip-path: inset(0 0 0 0);
  }
}
</style>
