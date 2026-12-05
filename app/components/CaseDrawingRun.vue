<script setup lang="ts">
// Drawing for case 01 (site-health-checker): one run, start to report. A stack of 10 pages (the most one run reads),
// a path with even ticks (one request per second), a list of 8 checks, a second path, and the report with its
// findings ordered by priority (three, two or one marks per row). Only what the case text states.
// Line weights: 2.5 for outlines, 1 for inner detail; shapes are filled with the panel's sky blue so the white lines
// stay readable where they cross the panel's stripes.
defineProps<{ alt: string }>()

const sheets = Array.from({ length: 10 }, (_, k) => k)
const ticks = (from: number, to: number) => Array.from({ length: Math.floor((to - from) / 8) }, (_, i) => from + 6 + i * 8)
const marks = [3, 3, 2, 1, 1]
</script>

<template>
  <svg viewBox="0 0 480 320" role="img" :aria-label="alt" class="h-full w-full" fill="none">
    <!-- Up to 10 pages: 10 sheets, each 3 units behind the next. -->
    <rect v-for="k in sheets" :key="k" :x="30 + k * 3" :y="112 + k * 3" width="56" height="72" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <path d="M66 156 H104 M66 166 H100 M66 176 H104 M66 186 H92" stroke="#FFFFFF" stroke-width="1" />

    <!-- Paths with even ticks: one request per second. Each path lies on a sky band (CaseDrawingLink.vue). -->
    <CaseDrawingLink d="M120 170 H176 M170 164 L178 170 L170 176 M270 170 H326 M320 164 L328 170 L320 176" :band="18" />
    <path v-for="x in [...ticks(120, 176), ...ticks(270, 326)]" :key="x" :d="`M${x} 164 V176`" stroke="#FFFFFF" stroke-width="1" />

    <!-- 8 checks: a list of eight rows, each a small box and a line. -->
    <rect x="184" y="104" width="80" height="132" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <g v-for="i in 8" :key="i">
      <rect x="192" :y="111 + (i - 1) * 15" width="9" height="9" stroke="#FFFFFF" stroke-width="1" />
      <path :d="`M208 ${115.5 + (i - 1) * 15} H254`" stroke="#FFFFFF" stroke-width="1" />
    </g>

    <!-- Report: a page with a folded corner; findings ordered by priority (more marks first). -->
    <path d="M334 100 H414 L430 116 V240 H334 Z" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <path d="M414 100 V116 H430" stroke="#FFFFFF" stroke-width="1" />
    <g v-for="(m, j) in marks" :key="j">
      <rect v-for="n in m" :key="n" :x="342 + (n - 1) * 7" :y="122 + j * 22" width="4" height="10" fill="#FFFFFF" />
      <path :d="`M368 ${127 + j * 22} H420`" stroke="#FFFFFF" stroke-width="1" />
    </g>

    <CaseDrawingLabel text="up to 10 pages" :x="24" :y="80" :dot="[58, 112]" :end="[58, 88]" />
    <CaseDrawingLabel text="8 checks" :x="186" :y="80" :dot="[224, 104]" :end="[224, 88]" />
    <CaseDrawingLabel text="report, by priority" :x="290" :y="290" :dot="[382, 240]" :end="[382, 276]" />
    <CaseDrawingLabel text="1 request / s" :x="96" :y="290" :dot="[150, 176]" :end="[150, 276]" />
  </svg>
</template>
