// The case drawing's 3D / 2D views on the page (CaseDrawing.vue puts four drawings in; the stylesheet shows one), and
// the move between them when the visitor uses the view switch (ViewSwitch.vue; CasePanel.vue calls swapView).
//
// The move: the drawing that was on screen stays shown, laid over the new one (class is-leaving, main.css), and fades
// out with a slight blur in 200 ms; the blur blends the two drawings, so the change reads as one drawing turning into
// the other rather than two pictures crossing. Under it, the pen draws the new drawing from its first line
// (case-plot.ts), as on arrival at a case page. With motion off (the header switch or the device's "reduce motion"
// setting), the drawings swap at once. A second click while the move runs ends it first: the old drawing goes, the
// one being drawn is finished, and the new move starts from the drawing on screen.
import { plotDrawing } from './case-plot'
import { easeOut, motionOk } from './page-sheet'

// A gentle ease-out (starts at once, then slows), so the fade is seen rather than read as a cut.
const FADE: KeyframeAnimationOptions = { duration: 200, easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', fill: 'forwards' }

// The move running now, if any.
let fade: { svg: SVGSVGElement; anim: Animation } | null = null
let endPlot: (() => void) | null = null

// The drawing on screen inside root: the first of the four that the stylesheet does not hide.
export function visibleView(root: Element | null | undefined): SVGSVGElement | null {
  if (!root) return null
  return [...root.querySelectorAll<SVGSVGElement>('svg.case-view')].find((svg) => getComputedStyle(svg).display !== 'none') ?? null
}

// From the drawing that was on screen to the one the stylesheet shows now.
export function swapView(from: SVGSVGElement, to: SVGSVGElement): void {
  cancelSwap()
  if (from === to || !motionOk()) return
  from.classList.add('is-leaving')
  const anim = from.animate([{ opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(2px)' }], FADE)
  fade = { svg: from, anim }
  const done = () => {
    if (fade?.anim !== anim) return
    fade = null
    from.classList.remove('is-leaving')
    anim.cancel()
  }
  anim.finished.then(done, done)
  endPlot = plotDrawing(to, 0, easeOut(), () => {})
}

// Ends the move running now, at once: the old drawing goes, the new one shows finished.
export function cancelSwap(): void {
  if (fade) {
    const { svg, anim } = fade
    fade = null
    svg.classList.remove('is-leaving')
    anim.cancel()
  }
  endPlot?.()
  endPlot = null
}
