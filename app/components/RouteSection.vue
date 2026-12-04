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
        <li v-for="r in routes" :key="r.code" class="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span class="rounded px-2 py-0.5 font-mono text-xs text-ink" :style="{ background: r.color }">{{ r.code }}</span>
          <span class="min-w-48 text-base font-medium">{{ r.title }}</span>
          <span class="hidden h-1.5 w-16 rounded-full sm:block" :style="{ background: r.color }" aria-hidden="true" />
          <span class="flex flex-wrap gap-2">
            <span v-for="a in r.areas" :key="a" class="rounded-md border border-[#2E4A6B] px-2 py-0.5 text-sm">{{ a }}</span>
          </span>
        </li>
      </ul>
    </div>
  </section>
</template>
