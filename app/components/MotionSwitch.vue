<script setup lang="ts">
// Motion switch in the header: "motion ■ on" / "motion □ off". Turning it off stops the moving decoration on every page
// (load sequence, globe, route chevrons, loader dots, slide-over scroll); the choice is kept for later visits.
// How it works: useMotionOk.ts. When the device itself asks for reduced motion, nothing moves anyway; the switch then
// shows "off" and cannot be pressed.
//
// role="switch" with aria-checked: a screen reader says "motion, switch, on". The visible "on"/"off" and the square are
// hidden from screen readers, because aria-checked already says it.
// The label and square are switched by CSS from the page root's data-motion mark (style below), not by Vue, so the
// right label shows from the very first paint, before the page's JavaScript has started.
const off = useMotionOff()
const motion = useMotionOk()
const deviceReduce = ref(false)
onMounted(() => {
  deviceReduce.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
})
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="motion"
    :disabled="deviceReduce"
    class="motion-switch press inline-flex items-center gap-1.5 rounded-md border border-ink px-2.5 py-[5px] font-mono text-xs text-ink disabled:opacity-70"
    @click="setMotionOff(!off)"
  >
    motion
    <span class="square inline-block h-[7px] w-[7px] border border-ink bg-ink" aria-hidden="true" />
    <span aria-hidden="true"><span class="when-on">on</span><span class="when-off">off</span></span>
  </button>
</template>

<style scoped>
/*
  Hover: the see-through switch fills white, in one hard cut, like the light-blue header chips (default.vue). Only on
  devices with a real pointer, and not while the switch is locked by the device's "reduce motion" setting.
  Press: the shared press look (class "press", main.css).
*/
@media (hover: hover) {
  .motion-switch:hover:not(:disabled) {
    background: #fff;
  }
}
/* Normal state: square filled, "on". */
.when-off {
  display: none;
}
/* Off by the header switch, or by the device setting: square empty, "off". */
html[data-motion='off'] .square {
  background: transparent;
}
html[data-motion='off'] .when-on {
  display: none;
}
html[data-motion='off'] .when-off {
  display: inline;
}
@media (prefers-reduced-motion: reduce) {
  .square {
    background: transparent;
  }
  .when-on {
    display: none;
  }
  .when-off {
    display: inline;
  }
}
</style>
