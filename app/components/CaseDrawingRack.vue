<script setup lang="ts">
// Drawing for case 02 (server-room internship): one rack and the points the inspections covered. A rack front with
// eight units, each with an indicator light and a label tag; cables from the rack to a network switch; the paper
// temperature log (filled in daily); the room's CCTV camera. Only what the case text states.
// Line weights: 2.5 for outlines, 1 for inner detail; shapes are filled with the panel's sky blue.
defineProps<{ alt: string }>()

const units = Array.from({ length: 8 }, (_, i) => 56 + i * 27)
</script>

<template>
  <svg viewBox="0 0 480 320" role="img" :aria-label="alt" class="h-full w-full" fill="none">
    <!-- CCTV camera on a ceiling mount, its hood facing the rack. -->
    <CaseDrawingLink d="M404 26 V44" />
    <path d="M356 40 L372 44 H428 V64 H372 L356 68 Z" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <path d="M372 44 V64" stroke="#FFFFFF" stroke-width="1" />

    <!-- Rack: frame with two rails, eight units. -->
    <rect x="150" y="40" width="120" height="240" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <path d="M158 40 V280 M262 40 V280" stroke="#FFFFFF" stroke-width="1" />
    <g v-for="y in units" :key="y">
      <rect x="164" :y="y" width="92" height="21" stroke="#FFFFFF" stroke-width="1" />
      <circle cx="172" :cy="y + 10.5" r="3" fill="#FFFFFF" />
      <path :d="`M184 ${y + 7} H218 M184 ${y + 14} H218`" stroke="#FFFFFF" stroke-width="1" />
      <rect x="232" :y="y + 7" width="18" height="7" stroke="#FFFFFF" stroke-width="1" />
    </g>

    <!-- Cables from three units to the switch. -->
    <CaseDrawingLink d="M256 72 C296 72 300 128 330 130 M256 99 C300 99 310 132 350 132 M256 126 C304 126 330 136 372 134" />

    <!-- Network switch with eight ports. -->
    <rect x="312" y="116" width="130" height="30" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <rect v-for="i in 8" :key="i" :x="320 + (i - 1) * 15" y="125" width="10" height="10" stroke="#FFFFFF" stroke-width="1" />

    <!-- Paper temperature log: a sheet with a grid of daily rows. -->
    <rect x="30" y="160" width="80" height="110" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <path d="M30 178 H110 M30 192 H110 M30 206 H110 M30 220 H110 M30 234 H110 M30 248 H110 M58 178 V270" stroke="#FFFFFF" stroke-width="1" />

    <CaseDrawingLabel text="cables" :x="330" :y="90" :dot="[300, 102]" :end="[328, 86]" />
    <CaseDrawingLabel text="indicator lights" :x="166" :y="30" anchor="end" :dot="[172, 66.5]" :end="[170, 34]" />
    <CaseDrawingLabel text="labels" :x="292" :y="204" :dot="[250, 201]" :end="[288, 200]" />
    <CaseDrawingLabel text="network switch" :x="310" :y="170" :dot="[377, 146]" :end="[377, 156]" />
    <CaseDrawingLabel text="temperature log, daily" :x="8" :y="306" :dot="[70, 270]" :end="[70, 292]" />
    <CaseDrawingLabel text="CCTV" :x="346" :y="40" anchor="end" :dot="[356, 54]" :end="[349, 44]" />
  </svg>
</template>
