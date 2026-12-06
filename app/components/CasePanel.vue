<script setup lang="ts">
// Drawing panel on a case page, in the style of a flat racing-game poster: a sky field with a navy outline and corner
// ticks, crossed by three stripes (white, orange, white) at the slant of the home page's orange stripe, a small block
// of dots in one corner, the case's line drawing in the middle (the default slot), and the result cells along the foot
// (CaseCells.vue) when the case text gives "x of y" figures. The caption sits above the frame: "fig.NN" and a phrase.
//
// The stripes are boxes leaned with skewX(-29deg): 0.55 px to the right for every 1 px up, the home stripe's slant
// at 1920 x 913. A skew keeps that angle at any panel size; the frame hides the parts that run past its edges.
//
// Between two cases (utils/case-slide.ts) the frame, the stripes and the dot block stay put; the caption and the
// drawing with its cells (data-slide="2") slide out and the new ones slide in, the last of the page's three groups.
// The frame hides whatever slides past its edges, so the new drawing seems to pass behind the frame's border.
import type { Figure } from '~/data/projects'

defineProps<{ code: string; caption: string; color: string; figures?: Figure[] }>()
</script>

<template>
  <div class="flex flex-col">
    <p data-caption data-slide="2" class="mb-3 flex items-center gap-2 font-mono text-xs text-ink">
      <span class="h-[7px] w-[7px] shrink-0 bg-ink" aria-hidden="true" />
      <span>fig.{{ code }}</span>
      <span>{{ caption }}</span>
    </p>
    <!-- Wrapper without clipping, so the corner ticks can sit just outside the frame. -->
    <div class="relative flex min-h-0 flex-1 flex-col">
      <KitTicks :offset="-8" :size="10" />
      <div data-panel class="relative flex min-h-0 flex-1 flex-col overflow-hidden border-[1.5px] border-ink bg-sky">
        <!-- Stripes: decoration. One leaned box holds all three, so their gaps stay even. -->
        <div class="absolute inset-y-0 left-[36%] flex -skew-x-[29deg]" aria-hidden="true">
          <span data-stripe class="w-16 bg-white" />
          <span data-stripe class="ml-3.5 w-[22px] bg-accent" />
          <span data-stripe class="ml-2.5 w-2 bg-white" />
        </div>
        <!-- Dot block: 5 x 3 navy dots in the top-right corner. From 1024 px only: on phones the drawing fills the frame. -->
        <div data-dots class="absolute right-4 top-4 hidden grid-cols-5 gap-2 lg:grid" aria-hidden="true">
          <span v-for="i in 15" :key="i" class="h-[3px] w-[3px] rounded-full bg-ink" />
        </div>
        <!--
          The drawing, centred. At most 480 px wide (its own size, so its 16-unit labels never pass 16 px); on tall
          windows (tailwind.config.ts) up to 700 px, where the labels switch to 11 units (CaseDrawingLabel.vue).
          Phones: a 3:2 area with less padding, so the labels stay at least 9 px; from 1024 px: whatever height is left.
        -->
        <!-- The sliding part: the drawing and the cells, in one box that takes the frame's room below the dots. -->
        <div data-slide="2" class="relative flex min-h-0 flex-1 flex-col">
          <div class="relative flex aspect-[3/2] items-center justify-center p-3 lg:aspect-auto lg:min-h-0 lg:flex-1 lg:p-5">
            <div class="h-full w-full max-w-[480px] tall:max-w-[700px]">
              <slot />
            </div>
          </div>
          <CaseCells v-if="figures?.length" :figures="figures" :color="color" class="relative" />
        </div>
      </div>
    </div>
  </div>
</template>
