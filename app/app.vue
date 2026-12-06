<script setup lang="ts">
// sheetTransition (utils/page-sheet.ts): on every page change the old page fades to white, then the new page fades in
// from white.
// casePageKey (utils/case-slide.ts): the four case pages share one key, so between two cases the page stays on screen
// (same key, same page) and the white change does not run; its contents change in place instead.
import { sheetTransition } from '~/utils/page-sheet'
import { casePageKey } from '~/utils/case-slide'
</script>

<template>
  <NuxtLayout>
    <NuxtPage :transition="sheetTransition" :page-key="casePageKey" />
  </NuxtLayout>
</template>
