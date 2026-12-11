<script setup lang="ts">
// Section heading in the kit style: square bullet, capitalised label, thin rule to the right edge.
// The label sits inside a real heading element (h2 by default), so the page's heading structure stays correct.
// The bullet, the rule and the optional rail node are decoration and are hidden from screen readers.
// introAt: during a page's entrance, when the heading appears, in ms. look: how.
//   'terminal' (About; main.css, terminal moves): the node flickers and the square comes on at that moment, the label
//     types, and the rule fills in 8 steps from 20 ms later.
//   'plot' (case pages; main.css, plotter moves): the node and the square fade in and the label is wiped in from the
//     left (300 ms each); the rule is drawn out to the right from 40 ms later (400 ms).
const props = withDefaults(defineProps<{ level?: 2 | 3; node?: boolean; introAt?: number; look?: 'terminal' | 'plot' }>(), {
  level: 2,
  node: false,
  look: 'terminal',
})
const slots = useSlots()

// The label's length in characters (one typing step each), read from the text given between the tags.
function labelLength() {
  const text = (slots.default?.() ?? []).map((v) => (typeof v.children === 'string' ? v.children : '')).join('')
  return text.trim().length || 8
}
const plot = computed(() => props.look === 'plot')
const at = (ms: number, more?: Record<string, string | number>) =>
  props.introAt === undefined ? undefined : { '--at': `${props.introAt + ms}ms`, ...more }
</script>

<template>
  <component :is="`h${level}`" class="relative flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-ink">
    <!-- Rail node: -23px puts the 7px dot's centre on KitRail's line (20px rail padding + 3.5px half dot - 0.5px half line). -->
    <span
      v-if="node"
      class="absolute -left-[23px] top-1/2 h-[7px] w-[7px] -translate-y-1/2 rounded-full bg-accent"
      :class="introAt !== undefined ? (plot ? 'p-fade' : 't-flicker') : undefined"
      :style="at(0, { '--dur': plot ? '300ms' : '160ms' })"
      aria-hidden="true"
    />
    <span
      class="h-[7px] w-[7px] shrink-0 bg-ink"
      :class="introAt !== undefined ? (plot ? 'p-fade' : 't-on') : undefined"
      :style="at(0)"
      aria-hidden="true"
    />
    <span
      :class="introAt !== undefined ? (plot ? 'p-wipe' : 't-type') : undefined"
      :style="plot ? at(0, { '--dur': '300ms', '--pad': '2px' }) : at(0, { '--n': labelLength(), '--ms': '18ms' })"
      ><slot
    /></span>
    <span
      class="h-px flex-1 bg-ink"
      :class="introAt !== undefined ? (plot ? 'p-draw-x' : 't-fill-x') : undefined"
      :style="plot ? at(40, { '--dur': '400ms' }) : at(20, { '--dur': '160ms', '--steps': 8 })"
      aria-hidden="true"
    />
  </component>
</template>
