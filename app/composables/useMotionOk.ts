// Motion has two off switches:
//   1. the visitor's device: the "reduce motion" setting of the operating system, which the browser passes on;
//   2. the motion switch in the header (MotionSwitch.vue), for visitors who want the page still without changing
//      their device settings.
// The header switch marks the page root, <html data-motion="off">. main.css then stops every CSS animation and
// transition, and the components that move things with JavaScript ask useMotionOk() below.
// The choice is saved in this browser (localStorage, key "motion"). A small script in nuxt.config.ts reads it before
// the page is drawn, so a visitor who switched motion off does not see the page start moving first.

// true while the header switch is off. useState shares one value between every component that asks.
export function useMotionOff() {
  return useState('motion-off', () => false)
}

// Called by the header switch: remembers the choice, marks the page root, and tells every component (through useState).
export function setMotionOff(off: boolean) {
  useMotionOff().value = off
  if (off) document.documentElement.dataset.motion = 'off'
  else delete document.documentElement.dataset.motion
  try {
    localStorage.setItem('motion', off ? 'off' : 'on')
  } catch {
    // Storage can be blocked (private windows, strict settings); the switch still works for this visit.
  }
}

// true when moving decoration may run: the device allows motion AND the header switch is on.
// It starts as false, during the site build and until the page is on screen, so nothing moves before the browser
// has been asked; it also follows the device setting if the visitor changes it while the page is open.
export function useMotionOk() {
  const deviceOk = ref(false)
  const off = useMotionOff()
  let query: MediaQueryList | null = null
  const update = () => {
    deviceOk.value = !!query?.matches
  }
  onMounted(() => {
    // The page root already carries the saved choice (set by the script in nuxt.config.ts); copy it into the shared value.
    off.value = document.documentElement.dataset.motion === 'off'
    query = window.matchMedia('(prefers-reduced-motion: no-preference)')
    query.addEventListener('change', update)
    update()
  })
  onBeforeUnmount(() => query?.removeEventListener('change', update))
  return computed(() => deviceOk.value && !off.value)
}
