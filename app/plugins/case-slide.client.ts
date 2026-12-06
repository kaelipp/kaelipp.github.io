// The router steps for the slide between case pages (utils/case-slide.ts explains the slide itself).
//
// A plugin runs once when the site starts in the browser (".client" in the file name: never on the build machine).
// The router calls beforeEach before it changes the address and afterEach once it has. Between two case pages:
//   beforeEach  waits for the old contents to slide out. The router does not change the address (and so the page does
//               not swap in the new case's words) until this has finished, which is what keeps the swap out of sight.
//   afterEach   waits for Vue to put the new case on the page and for Nuxt to scroll (to the top, or back to where the
//               visitor was), then brings the new contents in. Nuxt scrolls in the frame after the swap, hence the wait
//               of two animation frames: the contents arrive at their final place and do not jump after arriving.
// Anything that is not a change between two different case pages is left alone (the white page change handles it).
// A change can be stopped part-way: by a newer click (that change then runs its own arrival), or by something that
// keeps the visitor where they are, such as a click on the current case's square while the old contents are leaving.
// In the second case the old contents slide back in, so the page is never left without them.
import type { RouteLocationNormalized } from 'vue-router'
import { caseSlug, caseDirection, slideIn, slideOut, takeSlideNote, type SlideDir, type SlideFocus } from '~/utils/case-slide'

export default defineNuxtPlugin(() => {
  const router = useRouter()
  // What the arrival needs, from the change now under way (`to` tells this change apart from a newer one).
  let arrival: { to: RouteLocationNormalized; dir: SlideDir; focus: SlideFocus } | null = null
  const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))

  router.beforeEach(async (to, from) => {
    const a = caseSlug(from.path)
    const b = caseSlug(to.path)
    if (!a || !b || a === b) return
    const n = takeSlideNote(to.path)
    const dir = n?.dir ?? caseDirection(from.path, to.path)
    arrival = { to, dir, focus: n?.focus ?? 'keep' }
    await slideOut(dir)
  })

  router.afterEach(async (to, _from, failure) => {
    // No slide, or a change a newer one replaced: nothing to do here.
    if (!arrival || arrival.to !== to) return
    const { dir, focus } = arrival
    arrival = null
    // Stopped, and the visitor stays on this case: bring its contents back from the side they left by.
    if (failure) return slideIn(-dir as SlideDir)
    await nextTick()
    await frame()
    await frame()
    // After a closing bar link the visitor is back at the top of the page: focus goes there too, so the next Tab press
    // starts from the top instead of from a link that is now far below.
    if (focus === 'start') document.getElementById('content')?.focus({ preventScroll: true })
    slideIn(dir)
  })
})
