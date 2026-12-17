<script setup lang="ts">
// The view switch, in the drawing panel's top-left corner (across from the dot block): "view", then 3D and 2D. The
// option showing is filled navy. It belongs to the panel's frame, so it stays put while the drawing slides between
// cases, and the choice holds for every case and later visits (useView.ts).
//
// Two toggle buttons in a group named "Drawing view": a screen reader says "Drawing view, group", then "3D, toggle
// button, pressed". The word "view" is hidden from screen readers, because the group's name already says it.
// The filled option is set by CSS from the page root's data-view mark (style below), not by Vue, so the right one shows
// from the very first paint, before the page's JavaScript has started; aria-pressed follows once it has.
const view = useView()
const options: { value: DrawingView; label: string }[] = [
  { value: '3d', label: '3D' },
  { value: '2d', label: '2D' },
]
</script>

<template>
  <div role="group" aria-label="Drawing view" class="flex items-center gap-0.5 rounded-md border border-ink bg-sky p-0.5 font-mono text-xs text-ink">
    <span class="px-1.5" aria-hidden="true">view</span>
    <button
      v-for="o in options"
      :key="o.value"
      type="button"
      :data-option="o.value"
      :aria-pressed="view === o.value"
      class="option press rounded px-2 py-[3px]"
      @click="setView(o.value)"
    >
      {{ o.label }}
    </button>
  </div>
</template>

<style scoped>
/* The option showing: 3D unless the page root is marked 2D. */
.option[data-option='3d'],
html[data-view='2d'] .option[data-option='2d'] {
  background: #10243d;
  color: #fff;
}
html[data-view='2d'] .option[data-option='3d'] {
  background: transparent;
  color: #10243d;
}
/* Hover: the option not showing fills white, in one hard cut, like the motion switch. Only with a real pointer. */
@media (hover: hover) and (pointer: fine) {
  html:not([data-view='2d']) .option[data-option='2d']:hover,
  html[data-view='2d'] .option[data-option='3d']:hover {
    background: #fff;
  }
}
</style>
