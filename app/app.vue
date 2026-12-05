<script setup lang="ts">
// sheetTransition (utils/page-sheet.ts): on every page change the old page fades to white, then the new page fades in
// from white.
import { sheetTransition } from '~/utils/page-sheet'
</script>

<template>
  <NuxtLayout>
    <NuxtPage :transition="sheetTransition" />
  </NuxtLayout>
</template>
