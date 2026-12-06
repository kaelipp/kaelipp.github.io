<script setup lang="ts">
// Living micro-text under the project cards. Three behaviours together:
//   loader: six dots fill one by one, then start again;
//   follow: the number of the highlighted card (the one under the mouse or keyboard focus, or the one the page is
//           stepping through when idle) shows in navy, and the serial's last two digits match it;
//   timer:  "t+hh:mm:ss" counts the time since the page opened, with a blinking block cursor after it.
// Decoration only, hidden from screen readers. With reduced motion nothing changes on its own.
const props = defineProps<{
  active: number | null // highlighted card, 0 = first
  count: number // number of cards
  startAt?: number // during the load sequence: when the lines start typing in (ms)
  section?: number // the serial's section number (serial.ts): 1 home (the default), 2 about
  codes?: string[] // the card numbers in the order shown; 01, 02, ... unless given (About lists them in road order)
  msPerChar?: number // typing speed during the load sequence: ms per character (20 unless given; About types at 10)
}>()

const motion = useMotionOk()
const filled = ref(0) // loader: how many of the six dots are filled (0 to 6)
const seconds = ref(0)
let timers: number[] = []
watch(motion, (on) => {
  timers.forEach(clearInterval)
  timers = []
  if (!on) return
  const opened = Date.now()
  timers.push(window.setInterval(() => (filled.value = (filled.value + 1) % 7), 400))
  timers.push(window.setInterval(() => (seconds.value = Math.floor((Date.now() - opened) / 1000)), 1000))
})
onBeforeUnmount(() => timers.forEach(clearInterval))

const two = (n: number) => String(n).padStart(2, '0')
const codes = computed(() => props.codes ?? Array.from({ length: props.count }, (_, i) => two(i + 1)))
// The serial's last two digits follow the highlighted card's number (serial.ts: section, then 0, then the tag).
const serialText = computed(() => `00.26120-${two(props.section ?? 1)}0${codes.value[props.active ?? 0] ?? '01'}`)
const clock = computed(() => {
  const s = seconds.value
  return `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`
})

// Typing in: the same mask as TypeLines.vue, one character per 20 ms (or msPerChar). Line lengths in characters (all monospace):
// line 1 = serial (14) + space + six dots with spaces (11); line 2 = "[ref] 01 / 02 / 03 / 04" (23) + " t+00:00:00" (11) + cursor.
const LINE_1 = 26
const LINE_2 = 35
const MS = computed(() => props.msPerChar ?? 20)
const lineStyle = (n: number, after: number) =>
  props.startAt === undefined ? undefined : { '--n': n, '--d': `${props.startAt + after}ms`, '--ms': `${MS.value}ms` }
</script>

<template>
  <p class="text-right font-mono text-[11px] text-ink/70" aria-hidden="true">
    <span class="line" :class="{ typing: startAt !== undefined }" :style="lineStyle(LINE_1, 0)"
      >{{ serialText }}{{ ' ' }}<template v-for="i in 6" :key="i"
        ><span class="dot" :class="{ on: filled >= i }" />{{ i !== 6 ? ' ' : '' }}</template
      ></span
    ><br />
    <span class="line" :class="{ typing: startAt !== undefined }" :style="lineStyle(LINE_2, LINE_1 * MS)"
      >[ref]{{ ' ' }}<template v-for="(c, i) in codes" :key="c"
        ><span :class="{ lit: i === active }">{{ c }}</span>{{ i !== codes.length - 1 ? ' / ' : '' }}</template
      >{{ ` t+${clock}` }}<span class="cursor"
    /></span>
  </p>
</template>

<style scoped>
/* inline-block + nowrap: each line is exactly as wide as its characters, so one step of the typing mask = one character. */
.line {
  display: inline-block;
  white-space: nowrap;
}
/* A loader dot: one character wide, a "." when empty and a small filled square when on, so the line never changes width. */
.dot {
  display: inline-block;
  width: 1ch;
  text-align: center;
}
.dot::before {
  content: '.';
}
.dot.on::before {
  content: '';
  display: inline-block;
  width: 5px;
  height: 5px;
  background: currentColor;
  vertical-align: middle;
}
/* The highlighted card number: navy box, white digits. box-shadow widens the box by 1px without moving the text. */
.lit {
  background: #10243d;
  color: #fff;
  box-shadow: 0 0 0 1px #10243d;
}
/* Block cursor, one character wide. */
.cursor {
  display: inline-block;
  width: 1ch;
  height: 1em;
  margin-left: 2px;
  background: currentColor;
  vertical-align: -0.15em;
}
@media (prefers-reduced-motion: no-preference) {
  .typing {
    animation: type calc(var(--n) * var(--ms)) steps(var(--n), end) var(--d) backwards;
  }
  /* About one blink per second: on for half, off for half, in hard cuts. */
  .cursor {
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
