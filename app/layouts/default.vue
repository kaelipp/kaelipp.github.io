<template>
  <div class="relative min-h-screen">
    <header class="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-8 pt-8 text-sm">
      <NuxtLink to="/" class="rounded-md bg-ink px-3 py-1 text-white">YOUR NAME</NuxtLink>
      <nav aria-label="Main" class="flex gap-2">
        <NuxtLink to="/" class="rounded-md bg-chip px-3 py-1">work 01</NuxtLink>
        <NuxtLink to="/about" class="rounded-md bg-chip px-3 py-1">about 02</NuxtLink>
      </nav>
    </header>
    <!-- <slot /> is where each page's own content is placed -->
    <slot />
  </div>
</template>
