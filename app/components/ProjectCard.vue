<script setup lang="ts">
// "props" are the inputs a parent passes in: <ProjectCard code="01" title="..." summary="..." />
defineProps<{
  code: string
  title: string
  summary: string
}>()
</script>

<template>
  <article class="rounded-lg border-2 border-ink bg-white p-3 text-sm">
    <span class="rounded bg-accent px-1.5 py-0.5 font-mono text-xs">{{ code }}</span>
    {{ title }}
    <p class="mt-1 text-xs text-ink/80">{{ summary }}</p>
  </article>
</template>
