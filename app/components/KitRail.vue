<script setup lang="ts">
// introAt: during a page's entrance, when the line starts drawing down, in ms. look: how. 'terminal' (About) fills it
// in 12 hard steps over 380 ms (main.css, t-fill-y); 'plot' (case pages) draws it on the site's curve over 900 ms
// (p-draw-y).
const props = withDefaults(defineProps<{ introAt?: number; look?: 'terminal' | 'plot' }>(), { look: 'terminal' })
const move = computed(() =>
  props.look === 'plot'
    ? { name: 'p-draw-y', style: { '--at': `${props.introAt}ms`, '--dur': '900ms' } }
    : { name: 't-fill-y', style: { '--at': `${props.introAt}ms`, '--dur': '380ms', '--steps': 12 } },
)
</script>

<template>
  <!--
    Section rail: a thin vertical line down the left of its content.
    Headings inside it can use <KitHeading node> to put an orange dot on the line.
    The line starts 7px down so it begins level with the first heading's dot.
  -->
  <div class="relative pl-5">
    <span
      class="absolute bottom-0 left-0 top-[7px] w-px bg-ink"
      :class="introAt !== undefined ? move.name : undefined"
      :style="introAt !== undefined ? move.style : undefined"
      aria-hidden="true"
    />
    <slot />
  </div>
</template>
