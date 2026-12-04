<template>
  <!--
    Section rail: a thin vertical line down the left of its content.
    Headings inside it can use <KitHeading node> to put an orange dot on the line.
    The line starts 7px down so it begins level with the first heading's dot.
  -->
  <div class="relative pl-5">
    <span class="absolute bottom-0 left-0 top-[7px] w-px bg-ink" aria-hidden="true" />
    <slot />
  </div>
</template>
