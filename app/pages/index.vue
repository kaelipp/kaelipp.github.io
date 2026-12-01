<script setup lang="ts">
import { projects } from '~/data/projects'

useSeoMeta({
  title: 'Work | YOUR NAME',
  description: 'Computer engineer working on networks, servers, and websites. Selected projects.',
})
</script>

<template>
  <main class="flex min-h-screen flex-col">
    <!-- Hero: decorative SVG behind (HeroDecor), real content in front -->
    <section class="relative overflow-hidden bg-sky px-8 pb-24 pt-28">
      <HeroDecor />
      <div class="relative z-10 grid gap-10 md:grid-cols-[minmax(0,1fr)_280px]">
        <div class="max-w-xl">
          <p class="font-mono text-xs">role / network and web operations</p>
          <h1 class="mt-3 font-display text-4xl font-medium leading-tight text-ink md:text-5xl">
            Computer engineer for networks, servers, and the sites on them
          </h1>
          <!-- Decorative loading-bar motif; carries no claim -->
          <div class="mt-5 flex items-center gap-3 font-mono text-xs" aria-hidden="true">
            <span>ld</span>
            <span class="inline-block h-2 w-32 bg-white"><span class="block h-full w-4/5 bg-accent" /></span>
          </div>
          <!-- Decorative micro-text: states no facts, hidden from screen readers -->
          <p class="mt-6 font-mono text-[11px] leading-relaxed text-ink/70" aria-hidden="true">
            00.12100-55301<br />sys.profile / rev 2026.12<br />node: portfolio_01 | grid: 8 x 12
          </p>
        </div>
        <section class="grid content-start gap-3" aria-label="Projects">
          <ProjectCard v-for="p in projects" :key="p.code" :code="p.code" :title="p.title" :summary="p.summary" :to="p.study ? `/projects/${p.slug}` : undefined" />
          <p class="text-right font-mono text-[11px] text-ink/70" aria-hidden="true">00.12100-55302 . . . . . .<br />[ref] 01 / 02 / 03 / 04</p>
        </section>
      </div>
    </section>
    <RouteSection />
  </main>
</template>
