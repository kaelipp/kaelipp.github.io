// Shapes for the home hero's colour bands, the detail on the orange stripe, the long line and the dot arrow.
// Pure maths: every function takes the measured hero (HeroLayout, from useHeroLayout.ts) and returns SVG path strings
// and positions in pixels, measured from the hero's top-left corner. Nothing here reads or changes the page.
// The bands are drawn by HeroBandsBlue.vue (A, B, dot arrow: under the stripe) and HeroBandsWhite.vue (C, E, F, G,
// stripe detail, long line: above the white area). Letters A to G follow the user's drawing of 2026-12-05.

export interface Box {
  top: number
  bottom: number
  left: number
  right: number
}

// A hero's size in pixels. The About page's decoration (about-geometry.ts) uses the stripe helpers below with only this.
export interface Size {
  w: number
  h: number
}

export interface HeroLayout extends Size {
  roleRight: number // right edge of the role line's letters
  h1Right: number // right edge of the headline's longest line (the letters, not the block)
  h1Bottom: number
  microRight: number // right edge and bottom of the micro-text under the headline
  microBottom: number
  // cards: left edge, bottom of the card list, the middle height of each card, and gap23, the middle of the gap
  // between cards 02 and 03
  cards: { left: number; bottom: number; mids: number[]; gap23: number }
  plate: Box | null // the route plate, or null while it is hidden (short windows)
  callout: Box | null // the wire globe's callout text (index.vue); it moves with the globe's size
}

// Shape of the route tracks (RouteTracks.vue draws them with these numbers; band C's label keeps clear of them).
//   RISE   how far the left part of each track sits above (-) or below (+) its card's middle
//   RUN    the straight piece between the 45-degree bend and the square
//   GAP    space between the square and its card; SQUARE: the square's size; WIDTH: the track's thickness
export const TRACK = { RISE: [-40, -40, 40, 40], RUN: [48, 64, 64, 48], GAP: 6, SQUARE: 14, WIDTH: 10 }

type Pt = [number, number]
const f = (n: number) => n.toFixed(1)
const pt = (p: Pt) => `${f(p[0])} ${f(p[1])}`

// The orange stripe's edges (HeroDecor.vue draws it at these shares of the width: left edge 0.61 at the top and 0.35
// at the bottom, right edge 0.65 and 0.39), as pixels from the left at height y.
export const stripeLeft = (L: Size, y: number) => L.w * (0.61 - 0.26 * (y / L.h))
export const stripeRight = (L: Size, y: number) => L.w * (0.65 - 0.26 * (y / L.h))

// A line that follows a path of straight pieces at a fixed distance on its left-hand side (left as seen when walking
// along the path, on a screen where y grows downwards). Each piece is moved sideways, and neighbouring pieces are
// joined where their moved lines cross, so the corners stay sharp.
function offsetLeft(points: Pt[], d: number): Pt[] {
  const moved = points.slice(1).map((b, i) => {
    const a = points[i]!
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    const nx = ((b[1] - a[1]) / len) * d
    const ny = (-(b[0] - a[0]) / len) * d
    return [
      [a[0] + nx, a[1] + ny],
      [b[0] + nx, b[1] + ny],
    ] as [Pt, Pt]
  })
  const out: Pt[] = [moved[0]![0]]
  for (let i = 0; i < moved.length - 1; i++) out.push(cross(moved[i]!, moved[i + 1]!))
  out.push(moved[moved.length - 1]![1])
  return out
}
// Where two lines (each given by two points) cross.
function cross([p1, p2]: [Pt, Pt], [p3, p4]: [Pt, Pt]): Pt {
  const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0])
  if (Math.abs(d) < 1e-9) return p2
  const a = p1[0] * p2[1] - p1[1] * p2[0]
  const b = p3[0] * p4[1] - p3[1] * p4[0]
  return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d]
}

// A small label: a 7 px square and a word in 9 px monospace. x, y = top-left corner.
export interface Label {
  x: number
  y: number
  text: string
  second?: string
}

// ---------- A: light-blue bent band on the blue side ----------
// Comes down from the top of the window beside the stripe, bends, and runs left to the window edge below the
// micro-text. Its outer edge leans a little more than the stripe; its right side runs 16 px under the stripe.
export interface BandA {
  d: string
  inset: string // thin navy line 10 px inside the outer edge
  dot: Pt // the dot that ends it
  label: Label
  top: number
  bottom: number
}
export function bandA(L: HeroLayout): BandA {
  const c = L.callout
  let top = L.microBottom + 56
  // The globe's callout text moves with the globe's size. Where it would sit across A's top edge (or inside A),
  // A moves down to start 8 px below the callout's last line.
  if (c && c.bottom + 8 > top && c.top < top + 64 + 8) top = c.bottom + 8
  const bottom = top + 64
  const under = (y: number) => stripeLeft(L, y) + 16
  const topX = stripeLeft(L, 0) - 0.07 * L.w
  // The slanted edge runs in a straight line from topX (at the top of the window) to the bend (at A's top). For it to
  // pass `gap` px clear of a box's right edge at that box's bottom, the bend must be at least this far right:
  const clearOf = (right: number, low: number, gap: number) => topX - ((topX - (right + gap)) * top) / low
  // Outer corner at the bend cut off at about 45 degrees: from 24 px back up the slanted edge (q1) to 24 px along the
  // flat edge (q2).
  const cut = (bend: number): [Pt, Pt] => {
    const len = Math.hypot(topX - bend, top)
    return [
      [bend + ((topX - bend) / len) * 24, top - (top / len) * 24],
      [bend - 24, top],
    ]
  }
  // x of A's outer edge at height y (above A's top): on the slanted line, or on the cut once below q1.
  const outerX = (bend: number, y: number) => {
    const [q1, q2] = cut(bend)
    if (y <= q1[1]) return topX - ((topX - bend) * y) / top
    return q1[0] + ((q2[0] - q1[0]) * (y - q1[1])) / (q2[1] - q1[1])
  }
  // The bend: about 12% of the width left of the stripe, but never closer than 48 px to the micro-text; far enough
  // right that the slanted edge passes 48 px clear of the headline, and 16 px clear of the callout when it is above A.
  let bendX = Math.max(
    stripeLeft(L, top) - 0.12 * L.w,
    L.microRight + 48,
    clearOf(L.h1Right, L.h1Bottom, 48),
    c && c.bottom <= top ? clearOf(c.right, c.bottom, 16) : 0,
  )
  // The bend's outer corner is cut off (below), and near the bend that cut lies left of the straight slanted line.
  // When the callout's bottom is level with the cut, the bend moves right until the cut, too, passes 16 px clear.
  // (Moving the bend moves the cut by almost the same amount; a second pass picks up the small rest.)
  for (let i = 0; c && c.bottom <= top && i < 2; i++) {
    const short = c.right + 16 - outerX(bendX, c.bottom)
    if (short > 0) bendX += short
  }
  const dotX = 0.2 * L.w
  if (bendX > stripeLeft(L, top) - 40) {
    // No room for the slanted part beside the stripe: A is the flat part only.
    return {
      d: `M -2 ${f(top)} L ${f(under(top))} ${f(top)} L ${f(under(bottom))} ${f(bottom)} L -2 ${f(bottom)} Z`,
      inset: `M ${f(under(top + 10))} ${f(top + 10)} H ${f(dotX)}`,
      dot: [dotX, top + 10],
      label: { x: stripeLeft(L, top) - 160, y: top + 20, text: 'zn.a' },
      top,
      bottom,
    }
  }
  const [q1, q2] = cut(bendX)
  const p0: Pt = [topX + ((topX - bendX) / top) * 2, -2] // start 2 px above the window, on the same slant
  const d = `M ${pt(p0)} L ${pt(q1)} L ${pt(q2)} L -2 ${f(top)} L -2 ${f(bottom)} L ${f(under(bottom))} ${f(bottom)} L ${f(under(-2))} -2 Z`
  const inset = offsetLeft([p0, q1, q2, [dotX, top]], 10)
  return {
    d,
    inset: 'M ' + inset.map(pt).join(' L '),
    dot: inset[inset.length - 1]!,
    label: { x: bendX - 140, y: top + 20, text: 'zn.a' },
    top,
    bottom,
  }
}

// ---------- B: navy bar under A ----------
// 45 px tall, from the left window edge to a third of the way to the stripe; its right end cut at 45 degrees.
// Near the end a thin slanted slit splits off a short end piece, and three still white chevrons point at the stripe.
export const B_GAP = 16
export const B_HEIGHT = 45
export interface BandB {
  pieces: string[]
  chevrons: string[]
  top: number
  bottom: number
}
export function bandB(L: HeroLayout, a: BandA): BandB {
  const top = a.bottom + B_GAP
  const bottom = top + B_HEIGHT
  const right = stripeLeft(L, top) / 3
  if (right < 200) {
    return { pieces: [`M -2 ${f(top)} H ${f(right)} L ${f(right - B_HEIGHT)} ${f(bottom)} H -2 Z`], chevrons: [], top, bottom }
  }
  const slit = right - 64 // top-left corner of the slit
  const mid = top + B_HEIGHT / 2
  const lastTip = slit - B_HEIGHT / 2 - 16 // the slit's left edge at mid-height, less 16 px
  const chevrons = [2, 1, 0].map((k) => {
    const x = lastTip - k * 10
    return `M ${f(x - 6)} ${f(mid - 6)} L ${f(x)} ${f(mid)} L ${f(x - 6)} ${f(mid + 6)}`
  })
  return {
    pieces: [
      `M -2 ${f(top)} H ${f(slit)} L ${f(slit - B_HEIGHT)} ${f(bottom)} H -2 Z`,
      `M ${f(slit + 6)} ${f(top)} H ${f(right)} L ${f(right - B_HEIGHT)} ${f(bottom)} H ${f(slit + 6 - B_HEIGHT)} Z`,
    ],
    chevrons,
    top,
    bottom,
  }
}

// ---------- Dot arrow, low in the blue area ----------
// The old 3 x 6 dot grid, reshaped into an arrow of dots pointing at the stripe: a shaft three dots tall and five long,
// and a head that narrows from seven dots to one. 13 px between dots.
export function dotArrow(L: HeroLayout): Pt[] {
  const cells: Pt[] = []
  for (let r = 2; r <= 4; r++) for (let c = 0; c <= 4; c++) cells.push([c, r])
  const head: [number, number, number][] = [
    [5, 0, 6],
    [6, 1, 5],
    [7, 2, 4],
    [8, 3, 3],
  ]
  for (const [c, from, to] of head) for (let r = from; r <= to; r++) cells.push([c, r])
  return cells.map(([c, r]) => [0.06 * L.w + c * 13, 0.88 * L.h + (r - 3) * 13])
}

// ---------- C: light-blue block at the top right ----------
// Its left edge curves down from the top of the window and turns, with a rounded corner, into a straight edge that
// runs right in the gap between cards 02 and 03, so cards 01 and 02 sit on it and 03 and 04 stay on white.
export interface BandC {
  d: string
  label: Label | null // null when track 02 leaves no room for it (narrow windows)
}
const CH = 5.6 // width of one character of the 9 px monospace labels (a little over the real 5.4 px)
export function bandC(L: HeroLayout): BandC {
  const g = L.cards.gap23
  const left = stripeRight(L, g) + 0.065 * L.w
  const topX = Math.max(left + 0.08 * L.w, stripeRight(L, 0) + 60)
  const r = 48
  // Label: 16 px in from the straight part of the left edge, high enough to stay clear of the rounded corner below.
  // Track 02 runs above it and then slants down to its card: its flat part sits at height flatY and starts slanting at
  // turnX, moving 1 px right for every 1 px down. Each line of the label must stay 8 px clear of the track's edge:
  // below the flat part, and left of the slanted part at the height of that line's top (a 45-degree distance of
  // 8 px plus half the track is that much times 1.414 measured across). On narrow windows there is no such room,
  // and the label is left out.
  const x = left + 16
  const y = g - 46
  const flatY = (L.cards.mids[1] ?? 0) + TRACK.RISE[1]!
  const turnX = L.cards.left - TRACK.GAP - TRACK.SQUARE / 2 - TRACK.RUN[1]! - Math.abs(TRACK.RISE[1]!)
  const clearance = TRACK.WIDTH / 2 + 8
  const clear = (right: number, top: number) =>
    top - flatY >= clearance && right <= turnX + (top - flatY) - clearance * Math.SQRT2
  const fits = clear(x + 11 + 4 * CH, y - 1) && clear(x + 11 + 11 * CH, y + 11)
  return {
    d: `M ${f(topX)} -2 Q ${f(left)} ${f(0.3 * (g - r))} ${f(left)} ${f(g - r)} A ${r} ${r} 0 0 0 ${f(left + r)} ${f(g)} H ${f(L.w + 2)} V -2 Z`,
    label: fits ? { x, y, text: 'zn.c', second: 'cards 01-02' } : null,
  }
}

// ---------- E, F, G: bands that rise from the bottom and bend to the right ----------
// E (sky), F (night) and G (mint) rise from the bottom of the window parallel to the stripe, then bend around one
// shared centre into straight edges that run to the right edge, with even 10 px white gaps between them.
// E's top edge is 28 px above the route plate, F's is level with the plate's middle (F runs behind the plate's
// lower half), and G fills the bottom-right corner when there are at least 110 px under the plate.
// "Offset" below = distance from E's outer edge, measured square to it; each band edge is a line at one offset.
export interface Bends {
  E: string
  F: string
  G: string | null
  cx: number // where the straight parts start (the shared centre's x)
  insetE: string
  dotE: Pt
  labels: Label[]
  plate: Box // the plate box the bands were fitted to (a stand-in when the plate is hidden)
}
export const GAP = 10
export function bendBands(L: HeroLayout): Bends | null {
  const P: Box = L.plate ?? { top: L.cards.bottom + 24, bottom: L.h - 64, left: 0.7 * L.w, right: L.w - 32 }
  if (P.bottom - P.top < 60) return null
  const yE = P.top - 28
  const oF = (P.top + P.bottom) / 2 - yE
  const hasG = L.h - P.bottom >= 110
  const oG = P.bottom + 62 - yE
  const R0 = (hasG ? oG : oF) + 48 // E's outer corner radius; the innermost rounded edge gets 48 px

  // E's outer edge: parallel to the stripe, 7.5% of the width to its right. k = how far it moves right per px up.
  const k = (0.26 * L.w) / L.h
  const s = Math.hypot(k, 1)
  const n: Pt = [1 / s, k / s] // unit step square to the edge, into the bands (right and down)
  const a0 = stripeRight(L, 0) + 0.075 * L.w // E's outer edge at y = 0
  // The shared centre: R0 below E's top edge and R0 inside its slanted edge.
  const cy = yE + R0
  const cx = a0 + R0 * s - cy * k
  const yStart = L.h + 40 // edges start below the window, so their ends never show

  const slantX = (o: number, y: number) => a0 + o * s - y * k
  // One band edge at offset o, from the bottom up, round the bend and out to the right.
  function edge(o: number) {
    const r = R0 - o
    const t: Pt = [cx - r * n[0], cy - r * n[1]] // where the slanted part meets the curve
    const start: Pt = t[1] < yStart ? [slantX(o, yStart), yStart] : t
    return { r, t, start, top: yE + o }
  }
  // Band between two offsets, as one closed shape: outer edge forwards, inner edge backwards.
  function band(o1: number, o2: number | null) {
    const e1 = edge(o1)
    let d = `M ${pt(e1.start)} L ${pt(e1.t)} A ${f(e1.r)} ${f(e1.r)} 0 0 1 ${f(cx)} ${f(e1.top)} H ${f(L.w + 2)}`
    if (o2 === null) return `${d} V ${f(yStart)} Z`
    const e2 = edge(o2)
    d += ` V ${f(e2.top)} H ${f(cx)} A ${f(e2.r)} ${f(e2.r)} 0 0 0 ${pt(e2.t)} L ${pt(e2.start)} Z`
    return d
  }
  // x of the edge at offset o, at height y (on the slanted part or on the curve).
  function edgeX(o: number, y: number) {
    const e = edge(o)
    if (y >= e.t[1]) return slantX(o, y)
    return cx - Math.sqrt(Math.max(0, e.r * e.r - (y - cy) ** 2))
  }

  // Thin white line 12 px inside E's outer edge, ending in a dot 16 px before the plate (or just past the bend).
  const e12 = edge(12)
  const dotX = Math.max(P.left - 16, cx + 16)
  const insetE = `M ${pt(e12.start)} L ${pt(e12.t)} A ${f(e12.r)} ${f(e12.r)} 0 0 1 ${f(cx)} ${f(e12.top)} H ${f(dotX)}`

  const labelY = L.h - 30
  // E's label goes 14 px right of its white inset line (which runs 12 px inside E's edge), F's 14 px inside its edge.
  const labels: Label[] = [
    { x: edgeX(12, labelY + 4) + 14, y: labelY, text: 'zn.e' },
    { x: edgeX(oF, labelY + 4) + 14, y: labelY, text: 'zn.f' },
  ]
  if (hasG) labels.push({ x: L.w - 64, y: P.bottom + 62 + 12, text: 'zn.g' })

  return {
    E: band(0, oF - GAP),
    F: band(oF, hasG ? oG - GAP : null),
    G: hasG ? band(oG, null) : null,
    cx,
    insetE,
    dotE: [dotX, e12.top],
    labels,
    plate: P,
  }
}

// ---------- Detail on the orange stripe ----------
// Hatching near the top, a line of text running up along the stripe, and a ruler on its blue-side edge in the lower
// part, with every fourth tick numbered by its height as a share of the hero (".68" = 68% of the way down).
export interface StripeDetail {
  clip: string
  hatch: string
  text: { x: number; y: number; angle: number }
  ticks: string
  numbers: { x: number; y: number; text: string }[]
}
export function stripeDetail(L: HeroLayout, a: BandA): StripeDetail {
  const sl = (y: number) => stripeLeft(L, y)
  const sr = (y: number) => stripeRight(L, y)
  const [y1, y2] = [76, 196]
  const clip = `M ${f(sl(y1) + 6)} ${y1} L ${f(sr(y1) - 6)} ${y1} L ${f(sr(y2) - 6)} ${y2} L ${f(sl(y2) + 6)} ${y2} Z`
  // "\" lines, 4 px thick, 8 px apart measured square to them (8 x 1.414 apart along a row).
  const step = 8 * Math.SQRT2
  let hatch = ''
  for (let x = sl(y2) - 140; x < sr(y1) + 10; x += step) hatch += `M ${f(x)} ${y1 - 6} l ${y2 - y1 + 12} ${y2 - y1 + 12} `

  const ty = 0.42 * L.h
  const k = (0.26 * L.w) / L.h
  const text = { x: (sl(ty) + sr(ty)) / 2, y: ty, angle: (Math.atan2(-1, k) * 180) / Math.PI }

  const bBottom = a.bottom + B_GAP + B_HEIGHT
  const from = Math.ceil(Math.max(bBottom + 40, 0.6 * L.h) / 8) * 8
  let ticks = ''
  const numbers: StripeDetail['numbers'] = []
  for (let y = from; y <= L.h - 24; y += 8) {
    const long = (y / 8) % 4 === 0
    ticks += `M ${f(sl(y))} ${y} h ${long ? 14 : 6} `
    if (long) numbers.push({ x: sl(y) - 5, y, text: `.${String(Math.round((y / L.h) * 100)).padStart(2, '0')}` })
  }
  return { clip, hatch, text, ticks, numbers }
}

// ---------- Long line, in band F under the plate ----------
// A rule from just past the bend to near the right edge: a thick first part, then a thin part with ticks under it.
// Text: "[ route areas ]" above the start, the marker's position (0.00 to 1.00) above the end, "scroll" below.
export interface LongLine {
  y: number
  x0: number
  x1: number
  thickEnd: number
  ticks: string
}
export function longLine(L: HeroLayout, b: Bends): LongLine {
  const y = b.plate.bottom + 30
  const x0 = b.cx + 16
  const x1 = L.w - 32
  const thickEnd = x0 + 0.18 * (x1 - x0)
  let ticks = ''
  for (let x = thickEnd, i = 0; x <= x1; x += 8, i++) ticks += `M ${f(x)} ${f(y + 1)} v ${i % 5 === 0 ? 8 : 4} `
  return { y, x0, x1, thickEnd, ticks }
}
