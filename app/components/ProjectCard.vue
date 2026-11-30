<script setup lang="ts">
// "props" are the inputs a parent passes in: <ProjectCard code="01" title="..." summary="..." />
// `to` is optional (the "?"): when a project has a case-study page, the card becomes a link to it.
defineProps<{
  code: string
  title: string
  summary: string
  to?: string
}>()
</script>

<template>
  <article class="rounded-lg border-2 border-ink bg-white p-3 text-sm">
    <span class="mr-1.5 rounded bg-accent px-1.5 py-0.5 font-mono text-xs">{{ code }}</span>
    <NuxtLink v-if="to" :to="to" class="underline decoration-2 underline-offset-2 hover:text-ink/70">{{ title }}</NuxtLink>
    <template v-else>{{ title }}</template>
    <p class="mt-1 text-xs text-ink/80">{{ summary }}</p>
  </article>
</template>
