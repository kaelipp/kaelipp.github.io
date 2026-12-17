<script setup lang="ts">
// Each route connects one project to the areas it used. Wording comes from the resume and project data only.
const routes = [
  { code: '01', title: 'site-health-checker', areas: ['Python', 'HTTP', 'Accessibility'], color: '#6FF0C8' },
  { code: '02', title: 'Server-room internship', areas: ['Networking', 'Monitoring'], color: '#FF7A2F' },
  { code: '03', title: 'IoT pentester capstone', areas: ['Computer security', 'IoT'], color: '#F0285F' },
  { code: '04', title: 'WordPress maintenance', areas: ['WordPress', 'Content publishing', 'SEO'], color: '#B9DDF4' },
]
</script>

<template>
  <section aria-labelledby="areas-heading" class="flex flex-1 flex-col">
    <!-- Diagonal cut joining the light hero to the dark section -->
    <div class="h-10 bg-night" style="clip-path: polygon(0 100%, 100% 0, 100% 100%, 0 100%)" aria-hidden="true" />
    <div class="flex-1 bg-night px-8 pb-14 pt-4 text-[#E6F2FB]">
      <h2 id="areas-heading" class="inline-block rounded-md bg-sky px-3 py-1.5 font-display text-base font-normal text-ink">
        Projects and the areas they touch
      </h2>
      <ul class="mt-8 space-y-6">
        <!-- Wide screens: each project's colour runs as a track across the band, the areas sit on it as stops, a ring ends it.
             Narrow screens: no track; the areas wrap under the title. -->
        <li
          v-for="r in routes"
          :key="r.code"
          class="flex flex-wrap items-center gap-x-4 gap-y-2 lg:grid lg:grid-cols-[2.5rem_14.5rem_1fr]"
        >
          <span class="justify-self-start rounded px-2 py-0.5 font-mono text-xs text-ink" :style="{ background: r.color }">{{ r.code }}</span>
          <span class="min-w-48 text-base font-medium">{{ r.title }}</span>
          <span class="relative flex flex-wrap gap-2 lg:min-h-9 lg:flex-nowrap lg:items-center lg:gap-12 lg:pl-7 lg:pr-14">
            <span class="absolute inset-y-0 left-0 right-3.5 my-auto hidden h-1 rounded-full lg:block" :style="{ background: r.color }" aria-hidden="true" />
            <span class="absolute inset-y-0 right-0 my-auto hidden size-6 rounded-full border-4 bg-night lg:block" :style="{ borderColor: r.color }" aria-hidden="true" />
            <span v-for="a in r.areas" :key="a" class="relative rounded-md border border-[#2E4A6B] bg-night px-2 py-0.5 text-sm">{{ a }}</span>
          </span>
        </li>
      </ul>
    </div>
  </section>
</template>
