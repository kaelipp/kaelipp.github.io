// The orange marker on a long line (home's band F, HeroLongLine.vue; the case pages' top strip, CaseLongLine.vue):
// its place on the line, from 0 (start) to 1 (end). It travels along the line and back, `tripMs` each way.
// `phase` runs from 0 to 2 and starts again; 0 to 1 is the way out, 1 to 2 the way back.
// Like the wire globe (WireframeObject.vue) it moves only while motion is allowed, at most about 30 times a second;
// with motion off it stays in the middle (0.50).
export function useLongLineMarker(tripMs = 24000) {
  const motion = useMotionOk()
  const pos = ref(0.5)
  let phase = 0.5
  let raf = 0
  let last = 0
  function tick(now: number) {
    raf = requestAnimationFrame(tick)
    if (last && now - last < 33) return
    const dt = last ? Math.min(now - last, 100) : 0
    last = now
    phase = (phase + dt / tripMs) % 2
    pos.value = phase < 1 ? phase : 2 - phase
  }
  watch(motion, (on) => {
    cancelAnimationFrame(raf)
    raf = 0
    if (on) {
      last = 0
      raf = requestAnimationFrame(tick)
    } else {
      phase = 0.5
      pos.value = 0.5
    }
  })
  onBeforeUnmount(() => cancelAnimationFrame(raf))
  return pos
}
