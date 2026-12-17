<script setup lang="ts">
// One case's line drawing, in both views: 3D (isometric, utils/drawings-3d.ts) and 2D (flat, utils/drawings-2d.ts),
// each at both label sizes (16 units; 11 on tall windows, where the drawing is up to 700 px wide). All four are on the
// page; the stylesheet shows one (main.css, "Case drawings"): the visitor's chosen view (the page root's data-view, no
// mark means 3D) at the size for the window. So the chosen view is right from the first paint, before any script runs.
//
// The drawings are made as text by the two modules and written in with v-html: they are this site's own code, never
// visitors' input. The 3D drawings each name their hatch pattern (the shaded sides) with the case and the size, so no
// two patterns on the page share an id.
import { drawing2d } from '~/utils/drawings-2d'
import { drawing3d } from '~/utils/drawings-3d'
import type { CaseSlug, LabelSize } from '~/utils/case-drawing-kit'

const props = defineProps<{ slug: CaseSlug; alt: string }>()

const SIZES: LabelSize[] = [16, 11]
const variants = computed(() => [
  ...SIZES.map((size) => ({ view: '3d', size, inside: drawing3d(props.slug, size, `case-hx-${props.slug}-${size}`) })),
  ...SIZES.map((size) => ({ view: '2d', size, inside: drawing2d(props.slug, size) })),
])
</script>

<template>
  <svg
    v-for="v in variants"
    :key="`${v.view}-${v.size}`"
    viewBox="0 0 480 320"
    fill="none"
    overflow="visible"
    role="img"
    :aria-label="alt"
    class="case-view h-full w-full"
    :data-view="v.view"
    :data-size="v.size"
    v-html="v.inside"
  />
</template>
