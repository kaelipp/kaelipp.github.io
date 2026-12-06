<script setup lang="ts">
// introAt: during a page's entrance (About), when the line starts drawing down, in ms (main.css, t-fill-y: 12 steps).
defineProps<{ introAt?: number }>()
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
      :class="{ 't-fill-y': introAt !== undefined }"
      :style="introAt !== undefined ? { '--at': `${introAt}ms`, '--dur': '380ms', '--steps': 12 } : undefined"
      aria-hidden="true"
    />
    <slot />
  </div>
</template>
