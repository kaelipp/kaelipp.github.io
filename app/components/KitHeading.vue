<script setup lang="ts">
// Section heading in the kit style: square bullet, capitalised label, thin rule to the right edge.
// The label sits inside a real heading element (h2 by default), so the page's heading structure stays correct.
// The bullet, the rule and the optional rail node are decoration and are hidden from screen readers.
withDefaults(defineProps<{ level?: 2 | 3; node?: boolean }>(), { level: 2, node: false })
</script>

<template>
  <component :is="`h${level}`" class="relative flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-ink">
    <!-- Rail node: -23px puts the 7px dot's centre on KitRail's line (20px rail padding + 3.5px half dot - 0.5px half line). -->
    <span v-if="node" class="absolute -left-[23px] top-1/2 h-[7px] w-[7px] -translate-y-1/2 rounded-full bg-accent" aria-hidden="true" />
    <span class="h-[7px] w-[7px] shrink-0 bg-ink" aria-hidden="true" />
    <span><slot /></span>
    <span class="h-px flex-1 bg-ink" aria-hidden="true" />
  </component>
</template>
