// White page change. When a link leads to another page, a white sheet (PageSheet.vue) fades in over the old page
// (200 ms), the new page takes its place while the sheet is fully white, and the sheet fades out to show it (300 ms).
// Both fades use the site's one easing curve (--ease-out in main.css): they change fast at first and settle slowly, so
// the page answers the click at once.
// The header stays visible above the sheet the whole time.
//
// sheetTransition is given to <NuxtPage> in app.vue. It is a setting for Vue's <Transition>:
//   mode 'out-in'  the old page leaves first, then the new one enters; never both at once.
//   css false      Vue adds no CSS classes; the functions below run the fades with the browser's animate().
// Vue calls onLeave when the old page should go and onEnter when the new one has arrived. Each calls done() when its
// fade has finished, and Vue then moves on. Nuxt waits for the leave to finish before it scrolls the new page, so the
// jump to the top (or back to where the visitor was) also happens behind the white.
// With motion off (the header switch, or the device's "reduce motion" setting) there is no fade: done() at once.
// The first page load has no leave or enter, so the sheet stays clear then.
import type { TransitionProps } from 'vue'

export const SHEET_OUT_MS = 200
export const SHEET_IN_MS = 300

// The fade now running, if any. A new fade stops it and starts from wherever it had got to.
let running: Animation | null = null

// Same two off switches as useMotionOk() (composables/useMotionOk.ts), read straight from the page, because these
// functions run outside any component. Exported: the slide between case pages (utils/case-slide.ts) uses it too.
export function motionOk(): boolean {
  return document.documentElement.dataset.motion !== 'off' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// The site's easing curve, --ease-out in main.css, read from the page so there is one place to change it. The written
// value is the fallback if the stylesheet has not loaded.
export function easeOut(): string {
  return getComputedStyle(document.documentElement).getPropertyValue('--ease-out').trim() || 'cubic-bezier(0.23, 1, 0.32, 1)'
}

// A gentler ease-out, for things settling into place: the contents arriving in the slide between cases
// (utils/case-slide.ts) and the stripes gliding with them (utils/stripe-glide.ts).
export const ARRIVE_EASE = 'cubic-bezier(0, 0, 0.2, 1)'

// Fade the sheet to opacity `to` over `ms` milliseconds, then call done(). done() is called exactly once, also when the
// fade is stopped part-way, so Vue never waits forever.
function fadeSheet(to: 0 | 1, ms: number, done: () => void) {
  const sheet = document.querySelector<HTMLElement>('[data-page-sheet]')
  const from = sheet ? getComputedStyle(sheet).opacity : '0' // read before stopping a running fade
  running?.cancel()
  running = null
  if (!sheet || !motionOk()) {
    if (sheet) sheet.style.opacity = '0'
    done()
    return
  }
  sheet.style.opacity = String(to) // the value it keeps once the fade is over
  const anim = sheet.animate([{ opacity: from }, { opacity: String(to) }], { duration: ms, easing: easeOut() })
  running = anim
  let ended = false
  const end = () => {
    if (ended) return
    ended = true
    if (running === anim) running = null
    done()
  }
  anim.onfinish = end
  anim.oncancel = end
}

export const sheetTransition: TransitionProps = {
  mode: 'out-in',
  css: false,
  onLeave: (_el, done) => fadeSheet(1, SHEET_OUT_MS, done),
  onEnter: (_el, done) => fadeSheet(0, SHEET_IN_MS, done),
}
