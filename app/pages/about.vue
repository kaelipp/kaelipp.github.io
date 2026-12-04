<script setup lang="ts">
useSeoMeta({
  title: 'About | YOUR NAME',
  description: 'Background of a Computer Engineering graduate: network administration, WordPress maintenance, and computer security.',
})
</script>

<template>
  <!-- From 1024px wide (lg): text column on the left, dot field on the right. Narrower screens: one column, no dot field. -->
  <main class="relative px-8 pb-16 pt-28 lg:grid lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:gap-20">
    <!-- Page corner brackets, top left and top right, like the home page's -->
    <KitTicks corners="top" :size="30" :weight="3" :offset="18" />
    <div>
      <h1 class="font-display text-3xl font-normal leading-tight text-ink">About</h1>
      <!-- Corner ticks frame the text block. Draft wording built only from the resume; the user edits it. -->
      <div class="relative mt-10 space-y-4 text-base leading-relaxed">
        <KitTicks />
        <p>Bachelor of Computer Engineering (2021 to 2025), with coursework in computer security, network engineering, and operating systems.</p>
        <p>Network administrator intern (2025 to 2026): server-room monitoring, routine equipment inspections, and camera operation and equipment installation at events. Before that, a 2024 remote contract maintaining a company website in WordPress, and a lab assistant role teaching a Computer Security course.</p>
      </div>
    </div>
    <!-- sticky: the dot field stays in view while the text scrolls; self-start lets it be shorter than the row -->
    <DotField class="sticky top-28 hidden h-[calc(100vh-10rem)] self-start lg:block">
      <TypeLines :play="false" :lines="[serial(2), 'sys.profile / rev 2026.12', 'node: about_02 | grid: 8 x 12']" />
    </DotField>
  </main>
</template>
