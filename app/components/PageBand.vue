<script setup lang="ts">
// Navy band at the top of a page: big number and a short bar in the page's colour, the page title (the page's h1),
// and a set of fact cells (label above value). Used by About; the case pages have their own title bar (CaseBar.vue).
// The default slot sits under the title, for anything a page wants there.
import type { SpecRow } from '~/data/projects'

const props = defineProps<{ number: string; color: string; title: string; cells: SpecRow[] }>()

// Three cells per row when the count divides by three (six cells), otherwise two (four cells), so no row is left half empty.
const cols = computed(() => (props.cells.length % 3 === 0 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'))
</script>

<template>
  <section aria-labelledby="page-title">
    <!-- Same diagonal top edge as the home page's navy band. -->
    <div class="h-8 bg-night" style="clip-path: polygon(0 100%, 100% 0, 100% 100%, 0 100%)" aria-hidden="true" />
    <!--
      From 1024px (lg): number | title, with the cells on a row below.
      From 1280px (xl): number | title | cells, all on one row.
    -->
    <div class="grid gap-x-10 gap-y-6 bg-night px-8 pb-8 pt-2 text-[#E6F2FB] lg:grid-cols-[auto_minmax(0,1fr)] xl:grid-cols-[auto_minmax(0,1fr)_minmax(0,34rem)]">
      <!-- Big number with the short colour bar under it. Decoration only. -->
      <div aria-hidden="true">
        <span class="block font-display text-5xl leading-none md:text-7xl" :style="{ color }">{{ number }}</span>
        <span class="mt-4 block h-1.5 w-16 rounded-full" :style="{ background: color }" />
      </div>
      <div class="self-end">
        <h1 id="page-title" class="font-display text-3xl font-normal leading-tight text-white">{{ title }}</h1>
        <slot />
      </div>
      <!-- Fact cells: label above value, each under a thin rule. -->
      <dl class="grid grid-cols-2 gap-x-6 gap-y-3 self-end lg:col-span-2 xl:col-span-1" :class="cols">
        <div v-for="cell in cells" :key="cell.label" class="border-t border-[#2E4A6B] pt-1.5">
          <dt class="font-mono text-[11px] uppercase tracking-[0.08em] text-chip">{{ cell.label }}</dt>
          <dd class="mt-0.5 text-sm leading-snug">{{ cell.value }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>
