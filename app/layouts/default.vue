<script setup lang="ts">
// Which nav chip is "on" (navy): "work" covers the home page and every project page, "about" the About page.
// "contact" jumps to the contact panel on the About page, so it is never shown as "on".
const route = useRoute()
const onWork = computed(() => route.path === '/' || route.path.startsWith('/projects/'))
const onAbout = computed(() => route.path.startsWith('/about'))
</script>

<template>
  <div class="relative min-h-screen">
    <!--
      Skip link: the first thing the Tab key reaches on every page. It is hidden (sr-only) until it has keyboard focus,
      then shows as a navy chip above the name badge. It jumps past the header to the page's <main id="content">.
      The padding is set only with focus (focus-visible:px-3 ...), because not-sr-only resets padding to 0.
    -->
    <a
      href="#content"
      class="sr-only z-30 rounded-md bg-ink text-sm text-white focus-visible:not-sr-only focus-visible:absolute focus-visible:left-8 focus-visible:top-1 focus-visible:px-3 focus-visible:py-1"
    >Skip to content</a>
    <!--
      Header: flex-wrap lets the items flow onto a second row.
      Phones (under 640px): the nav is full width (w-full), so it always wraps under the name and the motion switch.
      From 640px (sm:): the nav is only as wide as its chips, so everything fits one row.
      mr-auto on the name pushes everything after it to the right.
      ring-1 ring-inset ring-ink: a thin navy outline inside the light-blue chips, so they stay visible where they sit on
      the light-blue band at the top right of the home page (HeroBandsWhite.vue).
    -->
    <header class="absolute inset-x-0 top-0 z-20 flex flex-wrap items-center gap-x-2 gap-y-2.5 px-8 pt-8 text-sm">
      <NuxtLink to="/" class="mr-auto rounded-md bg-ink px-3 py-1 text-white">YOUR NAME</NuxtLink>
      <MotionSwitch />
      <nav aria-label="Main" class="flex w-full flex-wrap gap-2 sm:ml-[18px] sm:w-auto">
        <NuxtLink to="/" class="rounded-md px-3 py-1" :class="onWork ? 'bg-ink text-white' : 'bg-chip ring-1 ring-inset ring-ink'">work 01</NuxtLink>
        <NuxtLink to="/about" class="rounded-md px-3 py-1" :class="onAbout ? 'bg-ink text-white' : 'bg-chip ring-1 ring-inset ring-ink'">about 02</NuxtLink>
        <NuxtLink to="/about#contact" class="rounded-md bg-chip px-3 py-1 ring-1 ring-inset ring-ink">contact 03</NuxtLink>
      </nav>
    </header>
    <!-- White sheet for the page change (PageSheet.vue): under the header, over the page. -->
    <PageSheet />
    <!-- <slot /> is where each page's own content is placed -->
    <slot />
  </div>
</template>
