<script setup lang="ts">
import { projects } from '~/data/projects'

// The file name [slug].vue makes one page for every /projects/<something> address.
// useRoute().params.slug holds the "<something>" part; find the project whose slug matches.
const route = useRoute()
const project = projects.find((p) => p.slug === route.params.slug && p.study)

if (!project) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}

useSeoMeta({
  title: `${project.title} | YOUR NAME`,
  description: project.study!.meta,
})
</script>

<template>
  <main v-if="project?.study" class="px-8 pb-16 pt-28">
    <p class="font-mono text-xs"><span class="rounded bg-accent px-1.5 py-0.5">{{ project.code }}</span></p>
    <h1 class="mt-2 max-w-xl font-display text-4xl font-medium text-ink">{{ project.title }}</h1>
    <p class="mt-2 max-w-xl font-mono text-xs text-ink/80">{{ project.study.meta }}</p>
    <section v-for="s in project.study.sections" :key="s.heading" class="mt-8 max-w-xl">
      <h2 class="font-mono text-xs uppercase tracking-wide text-ink">{{ s.heading }}</h2>
      <p v-if="s.text" class="mt-2 text-base leading-relaxed">{{ s.text }}</p>
      <ul v-if="s.items" class="mt-2 list-disc space-y-2 pl-5 text-base leading-relaxed">
        <li v-for="item in s.items" :key="item">{{ item }}</li>
      </ul>
    </section>
    <NuxtLink to="/" class="mt-10 inline-block font-mono text-xs underline underline-offset-2">back to work</NuxtLink>
  </main>
</template>
