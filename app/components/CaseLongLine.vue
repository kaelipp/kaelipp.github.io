<script setup lang="ts">
// The long line in a case page's top strip (chosen 2026-12-11; sketch: sketches/case-fill.html), the same as home's
// long line (HeroLongLine.vue): from the case squares to the right margin, a thick first part (18 % of its length), a
// thin rest with a tick under it every 8 px (every fifth one longer), and an orange marker that travels along it and
// back, 24 s each way (useLongLineMarker.ts). The number above the right end is the marker's place, 0.00 to 1.00;
// "[ case NN / 04 ]" sits above the start. With motion off the marker stays in the middle (0.50).
// Home's line is drawn in an SVG from measured positions; this one is made of boxes and takes whatever width its row
// leaves it, so it needs no measuring. The page shows it from 1024 px. Decoration only: hidden from screen readers.
// introAt: during a case page's entrance, when the line starts, in ms ([slug].vue). The rule and its ticks are wiped
// in from the left (600 ms) with the label (300 ms); the number and the marker fade in at +500.
const props = defineProps<{ number: string; total: string; introAt?: number }>()

const pos = useLongLineMarker(24000)

const intro = computed(() => props.introAt !== undefined)
const at = (ms: number, more: Record<string, string> = {}) =>
  props.introAt === undefined ? undefined : { '--at': `${props.introAt + ms}ms`, ...more }
</script>

<template>
  <!-- 30 px high, the current square's height; the line runs along the middle. -->
  <div class="relative h-[30px] font-mono text-[9px] leading-none text-white" aria-hidden="true">
    <span class="absolute bottom-[calc(50%+8px)] left-0" :class="{ 'p-wipe': intro }" :style="at(0, { '--dur': '300ms', '--pad': '2px' })"
      >[ case {{ number }} / {{ total }} ]</span
    >
    <span class="absolute bottom-[calc(50%+8px)] right-0" :class="{ 'p-fade': intro }" :style="at(500)">{{ pos.toFixed(2) }}</span>
    <!-- The rule and its ticks: a box with no height on the middle line; each piece hangs from it. The wipe's 10 px of
         room above and below keeps the long ticks (2 to 10 px under the line) uncut while it runs. -->
    <div class="absolute inset-x-0 top-1/2" :class="{ 'p-wipe': intro }" :style="at(0, { '--dur': '600ms', '--pad': '10px' })">
      <span class="absolute left-0 top-[-2px] h-1 w-[18%] bg-white" />
      <span class="absolute left-[18%] right-0 top-0 h-px bg-white" />
      <span class="ticks absolute left-[18%] right-0 top-[2px] h-2" />
    </div>
    <!-- The marker: a box as wide as the line, moved right by the marker's share of its own width; the orange wedge
         sits on its left edge, its tip 2 px above the line. Only this box changes as the marker moves. -->
    <div class="marker absolute inset-x-0 top-1/2" :style="{ '--p': pos }">
      <span class="wedge absolute bottom-[2px] left-[-5px] h-1.5 w-2.5 bg-accent" :class="{ 'p-fade': intro }" :style="at(500)" />
    </div>
  </div>
</template>

<style scoped>
/* Ticks, 1 px wide: a short one (4 px) every 8 px, a long one (8 px) every 40 px, both starting at the left end. */
.ticks {
  background-image:
    repeating-linear-gradient(to right, #fff 0 1px, transparent 1px 40px),
    repeating-linear-gradient(to right, #fff 0 1px, transparent 1px 8px);
  background-size:
    100% 8px,
    100% 4px;
  background-repeat: no-repeat;
}
.marker {
  transform: translateX(calc(var(--p) * 100%));
}
/* A small wedge pointing down at the rule. */
.wedge {
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}
</style>
