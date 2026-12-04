<script setup lang="ts">
// One stat bar: a label with its real count ("9 / 10 attempts"), a bar filled to that share, and a small
// triangle marker under the end of the fill. The text carries the figure; the bar and marker are decoration.
const props = defineProps<{ label: string; value: number; of: number; unit?: string; color: string }>()

// Share of the bar to fill, in percent (9 of 10 -> 90).
const percent = computed(() => Math.round((props.value / props.of) * 100))
// The count as text, e.g. "9 / 10 attempts" (built here so the space before the unit is kept).
const amount = computed(() => `${props.value} / ${props.of}${props.unit ? ` ${props.unit}` : ''}`)
</script>

<template>
  <div>
    <!-- flex-wrap: when the column is narrow the count moves under the label (ml-auto keeps it on the right). -->
    <p class="flex flex-wrap items-baseline gap-x-4 font-mono text-xs text-ink">
      <span>{{ label }}</span>
      <span class="ml-auto shrink-0">{{ amount }}</span>
    </p>
    <!-- Track: white with a navy outline, so light route colours (mint, light blue) still read against it. -->
    <div class="relative mt-1.5 h-2.5 border border-ink bg-white" aria-hidden="true">
      <span class="absolute inset-y-0 left-0" :style="{ width: `${percent}%`, background: color }" />
    </div>
    <!-- Marker: a box with no size whose borders form a small triangle pointing up at the end of the fill. -->
    <div class="relative h-2" aria-hidden="true">
      <span
        class="absolute top-0.5 h-0 w-0 -translate-x-1/2 border-x-[4px] border-b-[5px] border-x-transparent border-b-ink"
        :style="{ left: `${percent}%` }"
      />
    </div>
  </div>
</template>
