<script setup lang="ts">
// Facts list at the top of a case page's text column: the six spec rows that used to sit in the navy band.
// Each row: a small navy triangle, the label on the left, the value on the right, a thin rule under it that ends in a
// short upright tick (like the "ship statistics" rows on a team-select screen). A real description list (dl, dt, dd),
// so screen readers announce label and value as a pair; the triangle and the tick are decoration.
import type { SpecRow } from '~/data/projects'

defineProps<{ rows: SpecRow[] }>()
</script>

<template>
  <dl data-facts class="text-ink">
    <div v-for="row in rows" :key="row.label" class="relative flex items-baseline gap-4 border-b border-ink py-1.5 pl-4 pr-2">
      <span
        class="absolute left-0 top-1/2 h-0 w-0 -translate-y-1/2 border-y-[4px] border-l-[6px] border-y-transparent border-l-ink"
        aria-hidden="true"
      />
      <dt class="shrink-0 font-mono text-xs">{{ row.label }}</dt>
      <dd class="ml-auto text-right text-sm leading-snug">{{ row.value }}</dd>
      <!-- The tick stands on the rule at its right end: 2 px wide, 4 px tall. -->
      <span data-tick class="absolute -bottom-px right-0 h-1 w-0.5 bg-ink" aria-hidden="true" />
    </div>
  </dl>
</template>
