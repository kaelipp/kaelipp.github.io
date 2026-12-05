<template>
  <!--
    White sheet for the page change (utils/page-sheet.ts fades it). Fixed over the whole window: above the page, under
    the header (z-index 15 against the header's 20), so the header stays visible. pointer-events-none lets clicks pass
    through it; aria-hidden keeps screen readers from announcing it. Clear (opacity 0) except during a page change.
  -->
  <div data-page-sheet class="pointer-events-none fixed inset-0 z-[15] bg-white opacity-0" aria-hidden="true" />
</template>
