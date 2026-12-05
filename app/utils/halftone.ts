// Halftone: dots of one colour whose size changes across an area, so they read as a shade that fades in or out
// (the way print made shades of grey with black ink only). Used by the case page band (CaseBand.vue).
//
// How the dots are placed:
//   - a grid of points `step` apart, row by row from the top-left corner (0, 0) to (w, h);
//   - every other row is shifted half a step to the right, so the dots sit in a staggered pattern, not in columns;
//   - at each point, `size(x, y)` gives a number from 0 to 1 (values outside are cut to 0 or 1), and the dot's radius
//     is that number times `maxR`: 1 gives the biggest dot, 0 gives none;
//   - dots with a radius under 0.6 px are left out, because they would print as faint specks.
// Numbers are rounded to 2 decimals to keep the page's SVG short.

export interface Dot {
  x: number
  y: number
  r: number
}

const round2 = (n: number) => Math.round(n * 100) / 100

export function halftone(w: number, h: number, step: number, maxR: number, size: (x: number, y: number) => number): Dot[] {
  const dots: Dot[] = []
  for (let row = 0, y = 0; y <= h; row++, y += step) {
    for (let x = row % 2 ? step / 2 : 0; x <= w; x += step) {
      const r = maxR * Math.min(1, Math.max(0, size(x, y)))
      if (r >= 0.6) dots.push({ x: round2(x), y: round2(y), r: round2(r) })
    }
  }
  return dots
}
