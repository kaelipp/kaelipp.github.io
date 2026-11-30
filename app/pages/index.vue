<script setup lang="ts">
import { projects } from '~/data/projects'
</script>

<template>
  <main class="min-h-screen p-8">
    <p class="inline-block rounded-md bg-ink px-3 py-1 text-sm text-white">YOUR NAME</p>
    <h1 class="mt-12 max-w-xl font-display text-4xl font-medium text-ink">
      Computer engineer for networks, servers, and the sites on them
    </h1>
    <section class="mt-10 grid max-w-md gap-3" aria-label="Projects">
      <ProjectCard v-for="p in projects" :key="p.code" :code="p.code" :title="p.title" :summary="p.summary" />
    </section>
  </main>
</template>
