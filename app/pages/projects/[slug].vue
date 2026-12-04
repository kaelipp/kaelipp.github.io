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

// Previous and next project for the selector in the band. It wraps around: after the last comes the first.
const withPages = projects.filter((p) => p.study)
const at = withPages.indexOf(project)
const prev = withPages[(at - 1 + withPages.length) % withPages.length]!
const next = withPages[(at + 1) % withPages.length]!

// Micro-text for the dot field: this page's serial, its node name, and its place among the projects.
const total = String(projects.length).padStart(2, '0')
const microcopy = [serial(3, Number(project.code)), `node: projects_${project.code} | grid: 8 x 12`, `case ${project.code} / ${total} . . . . . .`]
</script>

<template>
  <main v-if="project?.study" class="relative pb-16 pt-24">
    <!-- Page corner brackets, top left and top right, like the home page's -->
    <KitTicks corners="top" :size="30" :weight="3" :offset="18" />

    <!-- Spec band: full width, navy, with the same diagonal top edge as the home page's navy band. -->
    <section aria-labelledby="project-title">
      <div class="h-8 bg-night" style="clip-path: polygon(0 100%, 100% 0, 100% 100%, 0 100%)" aria-hidden="true" />
      <!--
        From 1024px (lg): number | title, with the spec cells on a row below.
        From 1280px (xl): number | title | spec cells, all on one row.
      -->
      <div class="grid gap-x-10 gap-y-6 bg-night px-8 pb-8 pt-2 text-[#E6F2FB] lg:grid-cols-[auto_minmax(0,1fr)] xl:grid-cols-[auto_minmax(0,1fr)_minmax(0,34rem)]">
        <!-- Big number in the project's route colour, with the route bar from the home page under it. Decoration only. -->
        <div aria-hidden="true">
          <span class="block font-display text-5xl leading-none md:text-7xl" :style="{ color: project.color }">{{ project.code }}</span>
          <span class="mt-4 block h-1.5 w-16 rounded-full" :style="{ background: project.color }" />
        </div>
        <div class="self-end">
          <h1 id="project-title" class="font-display text-3xl font-normal leading-tight text-white">{{ project.title }}</h1>
          <!-- Selector: previous and next project, like a "team 1 / 8" picker. -->
          <nav aria-label="Other projects" class="mt-4 flex items-center gap-2 font-mono text-xs">
            <NuxtLink :to="`/projects/${prev.slug}`" :aria-label="`Previous project: ${prev.title}`" class="sel">&lsaquo;</NuxtLink>
            <span>case {{ project.code }} / {{ total }}</span>
            <NuxtLink :to="`/projects/${next.slug}`" :aria-label="`Next project: ${next.title}`" class="sel">&rsaquo;</NuxtLink>
          </nav>
        </div>
        <!-- Spec cells: label above value, three per row, each under a thin rule. -->
        <dl class="grid grid-cols-2 gap-x-6 gap-y-3 self-end sm:grid-cols-3 lg:col-span-2 xl:col-span-1">
          <div v-for="row in project.study.spec" :key="row.label" class="border-t border-[#2E4A6B] pt-1.5">
            <dt class="font-mono text-[11px] uppercase tracking-[0.08em] text-chip">{{ row.label }}</dt>
            <dd class="mt-0.5 text-sm leading-snug">{{ row.value }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <!--
      Below the band. From 1024px (lg): text column on the left, dot field on the right.
      Narrower screens: one column; the results panel (if any) comes first, before the text.
    -->
    <div class="flex flex-col gap-10 px-8 pt-14 lg:grid lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:gap-20">
      <div>
        <!-- Sections: corner ticks frame the block, the rail runs down its left side with a dot at each heading. -->
        <div class="relative">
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

      <!-- sticky: this column stays in view while the text scrolls; self-start lets it be shorter than the row -->
      <div
        class="relative order-first lg:sticky lg:top-28 lg:order-none lg:h-[calc(100vh-10rem)] lg:self-start"
        :class="{ 'hidden lg:block': !project.study.figures }"
      >
        <!-- The dot field fills the column behind the panel. It is decoration, so it sits in its own layer. -->
        <div class="absolute inset-0 hidden lg:block">
          <DotField class="h-full">
            <TypeLines :play="false" :lines="microcopy" />
          </DotField>
        </div>
        <!-- Results panel: only real "x of y" figures from the text above, drawn as stat bars. -->
        <section v-if="project.study.figures" class="relative rounded-lg border-2 border-ink bg-white p-4 lg:m-4 lg:max-w-md xl:m-8">
          <KitHeading>results</KitHeading>
          <ul class="mt-4 space-y-2">
            <li v-for="f in project.study.figures" :key="f.label">
              <StatBar :label="f.label" :value="f.value" :of="f.of" :unit="f.unit" :color="project.color" />
            </li>
          </ul>
        </section>
      </div>
    </div>
  </main>
</template>

<style scoped>
/* Selector buttons: small outlined boxes; filled light blue on hover and keyboard focus. */
.sel {
  display: inline-block;
  border: 1px solid #b9ddf4;
  border-radius: 4px;
  padding: 0 6px;
  line-height: 1.5;
}
.sel:hover,
.sel:focus-visible {
  background: #b9ddf4;
  color: #10243d;
}
</style>
