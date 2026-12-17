// Moving between case pages without leaving the page.
//
// The four case pages (/projects/site-health-checker and the other three) look the same apart from their contents:
// the same title bar, panel frame and band, in a different colour. So they share one page on screen. Every page shown
// by <NuxtPage> has a "key": when the key changes, Vue removes the old page and builds the new one, and that is when the
// white page change runs (utils/page-sheet.ts). casePageKey below gives all four case addresses the same key, 'case',
// so going from one case to another keeps the page and only changes what differs (the words, the drawing, the colours).
// Every other address keeps its own key (its path), so going to or from the home page or About still goes through white.
//
// The slide. What stays put (the "frame"): the header, the case squares, the title bar's box and its selector, the
// panel's box with its dots and view switch, the band, the closing bar's rule. The panel's stripes do not slide either:
// they glide to the new case's place as it comes in (CasePanel.vue, utils/stripe-glide.ts). What slides: everything marked
// data-slide="0|1|2" in the case components, the contents that differ from case to case. The number is the group:
//   0  the title bar's number and title block
//   1  the text column, the closing bar's links and contact line
//   2  the panel's caption, its drawing and its cells
// A change has two halves. slideOut moves the old contents 28 px towards the side they leave by and fades them out
// (150 ms, all groups together; they start moving at once and slow down, the site's --ease-out curve). Only then does the address change and the new case's words and drawing go into the
// same places; the old contents are held at opacity 0 until that happens, so nothing is seen mid-swap. slideIn then
// brings the new contents in from the other side (200 ms), group 0 first, group 1 40 ms later, group 2 40 ms after
// that. The header's motion switch and the device's "reduce motion" setting turn both halves off: the change is
// instant. The router steps that call these two functions are in plugins/case-slide.client.ts.
import { projects } from '~/data/projects'
import { ARRIVE_EASE, easeOut, motionOk } from '~/utils/page-sheet'

// The slug when `path` is the address of a case page ("/projects/<slug>", with or without a slash at the end) and that
// project has a case page; otherwise null.
export function caseSlug(path: string): string | null {
  const m = /^\/projects\/([^/]+)\/?$/.exec(path)
  if (!m) return null
  return projects.some((p) => p.slug === m[1] && p.study) ? m[1]! : null
}

// The page key for <NuxtPage> (app.vue). An unknown address such as /projects/no-such-case is not a case page, so it
// gets its own key, a new page, and shows the not-found page as before.
export function casePageKey(route: { path: string }): string {
  return caseSlug(route.path) ? 'case' : route.path
}

// 1: the new case comes in from the right (the old one leaves to the left). -1: the other way.
export type SlideDir = 1 | -1
// Where keyboard focus goes after the change. 'keep': it stays where it is (the title bar's arrows stay on screen).
// 'start': the start of the page (the closing bar's links are at the foot, and the page goes back to the top).
export type SlideFocus = 'keep' | 'start'

export const SLIDE_PX = 28
export const SLIDE_OUT_MS = 150
export const SLIDE_IN_MS = 200
export const SLIDE_STAGGER_MS = 40
// Both halves start fast and slow down at the end (in CSS terms both are "ease-out" curves). Leaving uses the site's
// strong curve, easeOut() (--ease-out in main.css), so the old contents move the moment the link is pressed; arriving
// uses a gentler one, ARRIVE_EASE (utils/page-sheet.ts), so the new contents settle softly into place.

// The previous/next links say which way the slide goes (so "previous" from case 01 to case 04 still moves right) and
// where focus goes. They leave a note when clicked, naming the case they lead to; the router step reads it. A change
// without a note (a case square, the browser's back button) works the direction out from the case numbers.
let note: { dir: SlideDir; focus: SlideFocus; slug: string } | null = null

export function noteSlide(dir: SlideDir, focus: SlideFocus, slug: string): void {
  note = { dir, focus, slug }
}

// The note, if it was left for the case at toPath, and clears it either way. A click that changed nothing here (Ctrl+
// click opens the case in a new tab) leaves a note for a change that never comes; it must not steer a later one.
export function takeSlideNote(toPath: string): { dir: SlideDir; focus: SlideFocus } | null {
  const n = note
  note = null
  return n && n.slug === caseSlug(toPath) ? { dir: n.dir, focus: n.focus } : null
}

// 1 when the target case's number is higher than the current one's, else -1.
export function caseDirection(fromPath: string, toPath: string): SlideDir {
  const code = (path: string) => Number(projects.find((p) => p.slug === caseSlug(path))?.code ?? 0)
  return code(toPath) > code(fromPath) ? 1 : -1
}

// The animations this module started and has not cancelled yet. A new half cancels them first, so a second click
// part-way through starts from wherever the contents had got to.
let running: Animation[] = []

const parts = () => [...document.querySelectorAll<HTMLElement>('[data-slide]')]

function cancelAll() {
  for (const a of running) a.cancel()
  running = []
}

// Move the old contents out towards -dir and fade them. The promise resolves when they are gone (at once with motion
// off), and also when they are stopped part-way, so the router waiting on it never hangs.
export function slideOut(dir: SlideDir): Promise<void> {
  if (!motionOk()) {
    cancelAll()
    return Promise.resolve()
  }
  // Read where each part is now (it may be mid-slide), before cancelling puts it back.
  const from = parts().map((el) => {
    const cs = getComputedStyle(el)
    const tx = cs.transform === 'none' ? 0 : new DOMMatrixReadOnly(cs.transform).m41
    return { el, o: cs.opacity, tx }
  })
  cancelAll()
  running = from.map(({ el, o, tx }) =>
    el.animate(
      [
        { opacity: o, transform: `translateX(${tx}px)` },
        { opacity: '0', transform: `translateX(${-dir * SLIDE_PX}px)` },
      ],
      // 'forwards': once finished, the part stays hidden until slideIn takes over.
      { duration: SLIDE_OUT_MS, easing: easeOut(), fill: 'forwards' },
    ),
  )
  return Promise.all(running.map((a) => a.finished.catch(() => {}))).then(() => {})
}

// Bring the new contents in from the dir side, one group after another. With motion off, only clear what slideOut left.
export function slideIn(dir: SlideDir): void {
  cancelAll()
  if (!motionOk()) return
  running = parts().map((el) =>
    el.animate(
      [
        { opacity: '0', transform: `translateX(${dir * SLIDE_PX}px)` },
        { opacity: '1', transform: 'translateX(0)' },
      ],
      // 'backwards': while a group waits for its turn it is already held at the start (hidden, to the side).
      { duration: SLIDE_IN_MS, delay: Number(el.dataset.slide) * SLIDE_STAGGER_MS, easing: ARRIVE_EASE, fill: 'backwards' },
    ),
  )
}
