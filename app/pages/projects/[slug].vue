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

// Micro-text for the dot field: this page's serial, its node name, and its place among the projects.
const total = String(projects.length).padStart(2, '0')
const microcopy = [serial(3, Number(project.code)), `node: projects_${project.code} | grid: 8 x 12`, `case ${project.code} / ${total} . . . . . .`]
</script>

<template>
  <!-- From 1024px wide (lg): text column on the left, dot field on the right. Narrower screens: one column, no dot field. -->
  <main v-if="project?.study" class="relative px-8 pb-16 pt-28 lg:grid lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:gap-20">
    <!-- Page corner brackets, top left and top right, like the home page's -->
    <KitTicks corners="top" :size="30" :weight="3" :offset="18" />
    <div>
      <p class="font-mono text-xs"><span class="rounded bg-accent px-1.5 py-0.5">{{ project.code }}</span></p>
      <h1 class="mt-2 font-display text-3xl font-normal leading-tight text-ink">{{ project.title }}</h1>
      <p class="mt-2 font-mono text-xs text-ink/80">{{ project.study.meta }}</p>
      <!-- Sections: corner ticks frame the block, the rail runs down its left side with a dot at each heading. -->
      <div class="relative mt-12">
        <KitTicks />
        <KitRail class="space-y-8">
          <section v-for="s in project.study.sections" :key="s.heading">
            <KitHeading node>{{ s.heading }}</KitHeading>
            <p v-if="s.text" class="mt-3 text-base leading-relaxed">{{ s.text }}</p>
            <ul v-if="s.items" class="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed">
              <li v-for="item in s.items" :key="item">{{ item }}</li>
            </ul>
          </section>
        </KitRail>
      </div>
      <NuxtLink to="/" class="mt-10 inline-block font-mono text-xs underline underline-offset-2">back to work</NuxtLink>
    </div>
    <!-- sticky: the dot field stays in view while the text scrolls; self-start lets it be shorter than the row -->
    <DotField class="sticky top-28 hidden h-[calc(100vh-10rem)] self-start lg:block">
      <TypeLines :play="false" :lines="microcopy" />
    </DotField>
  </main>
</template>
