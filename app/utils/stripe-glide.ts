// The stripes' glide between two cases (CasePanel.vue). Each case puts its stripes in their own place: one step further
// right per case (chosen 2026-12-17; sketch: sketches/case-stripes.html, option E). When the visitor moves to another
// case, the stripes do not jump to the new place: they travel there in 280 ms, on the same gentle curve as the arriving
// contents (utils/case-slide.ts), so both land together.
//
// How (a move called FLIP: first, last, invert, play): note where the stripes are drawn before the new case goes in;
// once it is in, draw them back at the old place with a transform, then let the transform run back to none.
// A placement says where the stripes' 480 x 320 drawing units are on screen: the top-left corner (x, y) and the size of
// one unit in px (k). It is read from where the layer is drawn, so a glide caught half-way starts the next one from
// where it had got to.
import { ARRIVE_EASE, motionOk } from './page-sheet.ts'

export type Placement = { x: number; y: number; k: number }
type Rect = { left: number; top: number; width: number; height: number }

export const GLIDE_MS = 280

// The layer is drawn in rect (with any transform it has now); w x h is its size without the transform. Inside it the
// units are as large as fit and centred (the svg's default fitting).
export function stripePlacement(rect: Rect, w: number, h: number): Placement {
  const k = Math.min(w / 480, h / 320)
  const s = rect.width / w // how much a running glide shrinks or grows the layer now
  return { x: rect.left + (s * (w - 480 * k)) / 2, y: rect.top + (s * (h - 320 * k)) / 2, k: k * s }
}

const r2 = (n: number) => Math.round(n * 100) / 100

// The glide's first frame for a w x h layer at rest at `to`: the transform that draws it at `from`, and the point it
// turns around (the units' top-left corner). Nothing when the stripes stay where they are.
export function glideFrom(from: Placement, to: Placement, w: number, h: number): { transform: string; origin: string } | null {
  const dx = from.x - to.x
  const dy = from.y - to.y
  const s = from.k / to.k
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(s - 1) < 0.001) return null
  return {
    transform: `translate(${r2(dx)}px, ${r2(dy)}px) scale(${Math.round(s * 10000) / 10000})`,
    origin: `${r2((w - 480 * to.k) / 2)}px ${r2((h - 320 * to.k) / 2)}px`,
  }
}

// The glide running now, if any.
let glide: Animation | null = null

// Where the stripes layer is drawn now.
export function placementOf(el: SVGSVGElement): Placement {
  return stripePlacement(el.getBoundingClientRect(), el.clientWidth, el.clientHeight)
}

// The new case is in: let the stripes travel from `from` (read before it went in) to where they now rest.
export function glideStripes(el: SVGSVGElement, from: Placement): void {
  cancelGlide()
  if (!motionOk()) return
  const g = glideFrom(from, placementOf(el), el.clientWidth, el.clientHeight)
  if (!g) return
  glide = el.animate(
    [
      { transform: g.transform, transformOrigin: g.origin },
      { transform: 'none', transformOrigin: g.origin },
    ],
    { duration: GLIDE_MS, easing: ARRIVE_EASE },
  )
}

// Ends a glide still running: the stripes show at their resting place.
export function cancelGlide(): void {
  glide?.cancel()
  glide = null
}
