// Load-sequence clock for things drawn after the page's script has started.
// A CSS animation counts its delay from the moment it starts. For the parts that are in the page's HTML (the stripe's
// sweep, the cards, the plate) that is when the browser first works out the page's styles, after the stylesheets
// have loaded: the load sequence's 0 ms, which can be a fraction of a second or more after the page started loading.
// Layers that measure the page first (the route tracks, the colour bands) appear only once the script runs, later
// still; a planned "appear at 1440 ms" would then happen at 1440 ms plus that delay.
// This clock notes how far into the load sequence the component appeared (`born`) and turns planned times into
// waits that count from that moment instead. The sequence's 0 ms is read from a timer animation on the white cover
// (index.vue, data-intro-zero), which starts with the HTML's other animations. Without that timer (not the first view,
// or motion off, when nothing is timed anyway), the start of the page load is used.
// When the page was opened from another page (About is usually reached from home), its HTML has only just been put on
// the screen when the script asks: the timer exists but starts with the next frame, so it has no start time yet. Its
// 0 ms is then "now" (the current frame's time), at most one frame early.
function introZero(): number {
  const cover = document.querySelector('[data-intro-zero]')
  const timer = cover?.getAnimations().find((a) => (a as CSSAnimation).animationName?.startsWith('intro-zero'))
  if (!timer) return 0
  if (typeof timer.startTime === 'number') return timer.startTime
  const frame = document.timeline.currentTime
  return typeof frame === 'number' ? frame : performance.now()
}

export function useIntroClock() {
  const born = ref(0)
  let zero = 0
  onMounted(() => {
    zero = introZero()
    born.value = performance.now() - zero
  })
  return {
    // For an animation that must move in step with one in the page's HTML: makes its clock count from the same 0 ms.
    // (startTime is the moment an animation's own clock reads 0; its delay and length then run from there.)
    align: (animation: Animation | undefined) => {
      if (animation) animation.startTime = zero
    },
    // For "hidden until": the wait still left, never below 0 (already past: show at once).
    wait: (plannedMs: number) => `${Math.max(0, Math.round(plannedMs - born.value))}ms`,
    // true when the component appeared after the given time (the animation it should have joined is already over).
    late: (endMs: number) => born.value >= endMs,
    // Where the load sequence is now, in ms (for drawings that a script redraws frame by frame, such as the wire ring).
    elapsed: () => performance.now() - zero,
  }
}
