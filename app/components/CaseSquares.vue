<script setup lang="ts">
// Case squares: one small square per case page, in the case's route colour, numbered 01 to 04, each a link.
// The current case's square is larger (30 px) with a navy outline; the others are 24 px, the minimum target size in
// WCAG 2.2 (2.5.8). Idea from the page dots at the top right of a game's team-select screen.
// NuxtLink marks the link of the page you are on with aria-current="page" by itself, so screen readers hear "current page".
import { projects } from '~/data/projects'

defineProps<{ current: string }>()

const cases = projects.filter((p) => p.study)
</script>

<template>
  <nav aria-label="Projects" class="flex items-center gap-1.5">
    <NuxtLink
      v-for="p in cases"
      :key="p.slug"
      :to="`/projects/${p.slug}`"
      class="flex items-center justify-center font-mono text-[10px] leading-none text-ink"
      :class="p.code === current ? 'h-[30px] w-[30px] border-2 border-ink' : 'h-6 w-6'"
      :style="{ background: p.color }"
    >
      {{ p.code }}
      <!-- The title is read out after the number; it is not shown (the square is too small for it). -->
      <span class="sr-only">{{ p.title }}</span>
    </NuxtLink>
  </nav>
</template>
