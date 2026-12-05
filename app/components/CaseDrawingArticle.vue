<script setup lang="ts">
// Drawing for case 04 (WordPress maintenance): one article, from page to search result. A WordPress article (title,
// photo, text), the three Yoast fields used for search (keyword, slug, description), and the search-result preview
// (title, address, description). Only what the case text states.
// Line weights: 2.5 for outlines, 1 for inner detail; shapes are filled with the panel's sky blue.
defineProps<{ alt: string }>()
</script>

<template>
  <svg viewBox="0 0 480 320" role="img" :aria-label="alt" class="h-full w-full" fill="none">
    <!-- Article: title bar, photo block, text lines. -->
    <rect x="24" y="60" width="100" height="190" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <path d="M34 76 H112" stroke="#FFFFFF" stroke-width="2.5" />
    <rect x="34" y="88" width="80" height="50" stroke="#FFFFFF" stroke-width="1" />
    <path d="M40 130 L58 110 L72 124 L84 114 L108 132" stroke="#FFFFFF" stroke-width="1" />
    <path d="M34 152 H114 M34 162 H108 M34 172 H114 M34 182 H100 M34 196 H114 M34 206 H110 M34 216 H96" stroke="#FFFFFF" stroke-width="1" />

    <!-- Paths between the three stages. -->
    <CaseDrawingLink d="M128 160 H172 M166 154 L174 160 L166 166 M308 160 H334 M328 154 L336 160 L328 166" />

    <!-- Yoast fields: keyword, slug, description (the last one taller). -->
    <rect x="180" y="96" width="122" height="28" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <rect x="180" y="150" width="122" height="28" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <rect x="180" y="204" width="122" height="44" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <path d="M188 110 H240 M188 164 H262 M188 216 H290 M188 226 H284 M188 236 H250" stroke="#FFFFFF" stroke-width="1" />

    <!-- Search-result preview: title (thick), address, two description lines. -->
    <rect x="340" y="112" width="126" height="92" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <path d="M350 130 H440" stroke="#FFFFFF" stroke-width="2.5" />
    <path d="M350 146 H416 M350 166 H456 M350 178 H444" stroke="#FFFFFF" stroke-width="1" />

    <CaseDrawingLabel text="article" :x="40" :y="44" :dot="[74, 60]" :end="[74, 50]" />
    <!-- The three field names sit just above their boxes, as a form labels its fields: no dot or leader needed. -->
    <CaseDrawingLabel text="keyword" :x="180" :y="90" />
    <CaseDrawingLabel text="slug" :x="180" :y="144" />
    <CaseDrawingLabel text="description" :x="180" :y="198" />
    <CaseDrawingLabel text="search preview" :x="334" :y="236" :dot="[403, 204]" :end="[403, 222]" />
  </svg>
</template>
