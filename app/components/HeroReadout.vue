<script setup lang="ts">
// Living micro-text under the headline. Four lines; three of them change on their own:
//   line 2: a small orange square blinks next to "live";
//   line 3: "cell RR.CC" steps through the 8 x 12 grid named on the same line, one cell every 600 ms;
//   line 4: "obj.01 rot NNN°" is the wire globe's real turning angle (WireframeObject.vue shares it as 'globe-deg'),
//           and the six cells fill one by one as the globe goes round (one cell per 60 degrees).
// Decoration only: the paragraph around it is hidden from screen readers. With motion off (header switch or the
// device setting) nothing changes: the cell stays at 01.01 and the globe, and so its angle, stand still.
const props = withDefaults(defineProps<{ play?: boolean }>(), { play: false })

const ROWS = 8
const COLS = 12
const two = (n: number) => String(n).padStart(2, '0')

const motion = useMotionOk()
const cell = ref(0) // 0 to 95, in reading order
let timer = 0
watch(motion, (on) => {
  clearInterval(timer)
  if (on) timer = window.setInterval(() => (cell.value = (cell.value + 1) % (ROWS * COLS)), 600)
})
onBeforeUnmount(() => clearInterval(timer))
const cellText = computed(() => `${two(Math.floor(cell.value / COLS) + 1)}.${two((cell.value % COLS) + 1)}`)

const degrees = useState<number>('globe-deg', () => 35)
const angleText = computed(() => String(degrees.value).padStart(3, '0'))
const filled = computed(() => Math.floor(degrees.value / 60) + 1)

// Typing in on first view: the same mask as TypeLines.vue, one character per 20 ms, one line after another.
// Line lengths in characters (all monospace; the square, each cell and "°" count as one):
const LENGTHS = [14, 32, 46, 22]
const MS = 20
const lineStyle = (i: number) => {
  if (!props.play) return undefined
  const before = LENGTHS.slice(0, i).reduce((a, b) => a + b, 0)
  return { '--n': LENGTHS[i], '--d': `${before * MS}ms`, '--ms': `${MS}ms` }
}
</script>

<template>
  <span class="line" :class="{ typing: play }" :style="lineStyle(0)">{{ serial(1, 0, 1) }}</span><br />
  <span class="line" :class="{ typing: play }" :style="lineStyle(1)">sys.profile / rev 2026.12 <span class="live" /> live</span><br />
  <span class="line" :class="{ typing: play }" :style="lineStyle(2)">node: portfolio_01 | grid: 8 x 12 | cell {{ cellText }}</span><br />
  <span class="line" :class="{ typing: play }" :style="lineStyle(3)"
    >obj.01 rot {{ angleText }}°{{ ' ' }}<span v-for="i in 6" :key="i" class="cell" :class="{ on: filled >= i }"
  /></span>
</template>

<style scoped>
/* inline-block + nowrap: each line is exactly as wide as its characters, so one step of the typing mask = one character. */
.line {
  display: inline-block;
  white-space: nowrap;
}
/* The "live" square and the six cells: one character wide each, so the lines never change width. */
.live,
.cell {
  display: inline-block;
  width: 1ch;
  text-align: center;
}
.live::before {
  content: '';
  display: inline-block;
  width: 6px;
  height: 6px;
  background: #ff7a2f;
  vertical-align: middle;
}
/* A cell: a "." when empty, a small filled square when on (the same look as the loader dots under the cards). */
.cell::before {
  content: '.';
}
.cell.on::before {
  content: '';
  display: inline-block;
  width: 5px;
  height: 5px;
  background: currentColor;
  vertical-align: middle;
}
@media (prefers-reduced-motion: no-preference) {
  .typing {
    animation: type calc(var(--n) * var(--ms)) steps(var(--n), end) var(--d) backwards;
  }
  /* About one blink per second, in hard cuts. */
  .live::before {
    animation: blink 1.06s step-end infinite;
  }
}
@keyframes type {
  from {
    clip-path: inset(0 100% 0 0);
  }
  to {
    clip-path: inset(0 0 0 0);
  }
}
@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
