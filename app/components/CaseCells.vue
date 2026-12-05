<script setup lang="ts">
// Results as cells, along the foot of a case page's drawing panel (CasePanel.vue). One cell per test or attempt that
// the case text counts: filled in the route colour when it passed, outlined only when it did not; passed cells come
// first. The cells show counts only (the text says how many attempts failed, not which ones).
// A short tick above every tenth cell helps count them. Idea from the numbered progression bar on a racing poster.
// Screen readers skip the cells and read one plain sentence per figure instead (the sr-only list).
import type { Figure } from '~/data/projects'

const props = defineProps<{ figures: Figure[]; color: string }>()

// Cells per row: up to 10 in one row; more than that in two equal rows (62 tests: two rows of 31).
const rows = computed(() =>
  props.figures.map((f) => ({
    ...f,
    perRow: f.of > 10 ? Math.ceil(f.of / 2) : f.of,
    sentence: `${f.label}: ${f.value} of ${f.of}${f.unit ? ` ${f.unit}` : ''}`,
  })),
)
</script>

<template>
  <div data-cells class="bg-night px-4 pb-3.5 pt-3 text-white">
    <ul class="sr-only">
      <li v-for="f in rows" :key="f.label">{{ f.sentence }}</li>
    </ul>
    <div aria-hidden="true" class="space-y-2.5">
      <div v-for="f in rows" :key="f.label" data-figure>
        <p class="flex justify-between gap-4 font-mono text-[11px]">
          <span>{{ f.label }}</span>
          <span>{{ f.value }} / {{ f.of }}</span>
        </p>
        <!-- gap-y leaves room for the ticks above the second row. -->
        <div class="mt-2 grid gap-x-[3px] gap-y-2.5" :style="{ gridTemplateColumns: `repeat(${f.perRow}, minmax(0, 1fr))` }">
          <span
            v-for="i in f.of"
            :key="i"
            data-cell
            v-bind="i <= f.value ? { 'data-pass': '' } : {}"
            class="relative h-2.5"
            :class="i <= f.value ? '' : 'border border-chip'"
            :style="i <= f.value ? { background: color } : {}"
          >
            <span v-if="i % 10 === 0" data-ruler class="absolute -top-1.5 right-0 h-1 w-0.5 bg-chip" />
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
