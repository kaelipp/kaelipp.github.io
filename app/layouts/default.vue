<script setup lang="ts">
// Which nav chip is "on" (navy): "work" covers the home page and every project page, "about" the About page.
const route = useRoute()
const onWork = computed(() => route.path === '/' || route.path.startsWith('/projects/'))
const onAbout = computed(() => route.path.startsWith('/about'))
</script>

<template>
  <div class="relative min-h-screen">
    <header class="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-8 pt-8 text-sm">
      <NuxtLink to="/" class="rounded-md bg-ink px-3 py-1 text-white">YOUR NAME</NuxtLink>
      <nav aria-label="Main" class="flex gap-2">
        <NuxtLink to="/" class="rounded-md px-3 py-1" :class="onWork ? 'bg-ink text-white' : 'bg-chip'">work 01</NuxtLink>
        <NuxtLink to="/about" class="rounded-md px-3 py-1" :class="onAbout ? 'bg-ink text-white' : 'bg-chip'">about 02</NuxtLink>
      </nav>
    </header>
    <!-- <slot /> is where each page's own content is placed -->
    <slot />
  </div>
</template>
