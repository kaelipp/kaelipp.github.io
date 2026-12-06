// Shapes for the About page's first screen (design D, approved by the user on 2026-12-05): the home hero's shapes with
// the colours swapped, white left of the orange stripe and sky right of it.
// Pure maths, like hero-geometry.ts: every function takes the measured page (AboutLayout, measured by AboutDecor.vue)
// and returns SVG paths and positions in pixels, from the top-left corner of the About hero. Nothing here reads or
// changes the page. Numbers in the comments are for a 1440 x 900 window, where the drawing was made.
import { stripeLeft, stripeRight, type Box, type Label, type Size } from './hero-geometry'

export type { Box }

export interface AboutLayout extends Size {
  textBottom: number // bottom of the text column (the "work" paragraph)
  cardLeft: number // left edge of the road's card column
  stops: { mid: number; color: string | null }[] // each road stop: its middle height, route colour (null = plain stop)
  plate: Box | null // the contact plate
}

type Pt = [number, number]
const f = (n: number) => n.toFixed(1)
const DEG = Math.PI / 180

// ---------- The orange stripe ----------
// The same stripe as home (HeroDecor.vue). The page also draws it in a stretched SVG, so it is there before any script
// runs; this copy is drawn again on top of the light-blue strip, whose edge tucks 16 px under the stripe.
export function aboutStripe(L: Size): string {
  const pts: Pt[] = [
    [stripeLeft(L, 0), 0],
    [stripeRight(L, 0), 0],
    [stripeRight(L, L.h), L.h],
    [stripeLeft(L, L.h), L.h],
  ]
  return 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z'
}

// ---------- Light-blue strip on the white side ----------
// Runs beside the stripe from the top of the window down to END, its outer edge parallel to the stripe and 5.4% of
// the width away from it (78 px), its foot cut off at 45 degrees. A thin navy line runs 10 px inside the outer edge and
// ends in a dot; the label "zn.a" sits beside it.
export const ABOUT_STRIP = { OFFSET: 0.054, END: 300, CUT: 24 }
export function aboutStrip(L: Size) {
  const out = (y: number) => stripeLeft(L, y) - ABOUT_STRIP.OFFSET * L.w
  const under = (y: number) => stripeLeft(L, y) + 16
  const { END: e, CUT: c } = ABOUT_STRIP
  const lineEnd = e - 38
  return {
    d: `M ${f(out(-2))} -2 L ${f(out(e - c))} ${e - c} L ${f(out(e - c) + c)} ${e} L ${f(under(e))} ${e} L ${f(under(-2))} -2 Z`,
    inset: `M ${f(out(-2) + 10)} -2 L ${f(out(lineEnd) + 10)} ${lineEnd}`,
    dot: [out(lineEnd) + 10, lineEnd] as Pt,
    label: { x: out(240) + 22, y: 245, text: 'zn.a' } as Label,
  }
}

// ---------- Detail on the stripe ----------
// As on home: navy hatching near the top, a line of text running up along the stripe, and a ruler on its white-side
// edge from `from` down, every fourth tick numbered by its height as a share of the hero (".68" = 68% of the way down).
export function aboutStripeMarks(L: Size, from: number) {
  const sl = (y: number) => stripeLeft(L, y)
  const sr = (y: number) => stripeRight(L, y)
  const [y1, y2] = [76, 196]
  const clip = `M ${f(sl(y1) + 6)} ${y1} L ${f(sr(y1) - 6)} ${y1} L ${f(sr(y2) - 6)} ${y2} L ${f(sl(y2) + 6)} ${y2} Z`
  // "\" lines, 4 px thick, 8 px apart measured square to them.
  const step = 8 * Math.SQRT2
  let hatch = ''
  for (let x = sl(y2) - 140; x < sr(y1) + 10; x += step)
    hatch += `M ${f(x)} ${y1 - 6} l ${y2 - y1 + 12} ${y2 - y1 + 12} `

  const ty = 0.42 * L.h
  const k = (0.26 * L.w) / L.h
  const text = {
    x: (sl(ty) + sr(ty)) / 2,
    y: ty,
    angle: (Math.atan2(-1, k) * 180) / Math.PI,
  }

  let ticks = ''
  const numbers: { x: number; y: number; text: string }[] = []
  for (let y = Math.ceil(from / 8) * 8; y <= L.h - 24; y += 8) {
    const long = (y / 8) % 4 === 0
    ticks += `M ${f(sl(y))} ${y} h ${long ? 14 : 6} `
    if (long)
      numbers.push({
        x: sl(y) - 5,
        y,
        text: `.${String(Math.round((y / L.h) * 100)).padStart(2, '0')}`,
      })
  }
  return { clip, hatch, text, ticks, numbers }
}

// ---------- Navy bar under the text ----------
// 45 px tall, 18 px under the text, from the left edge of the window; its end cut at 45 degrees, with a short end piece
// split off by a slit, and three white chevrons pointing toward the stripe (home's bar B, at a fixed length).
export const ABOUT_BAR = { GAP: 18, H: 45 }
export function aboutBar(L: AboutLayout) {
  const top = L.textBottom + ABOUT_BAR.GAP
  const bottom = top + ABOUT_BAR.H
  const mid = top + ABOUT_BAR.H / 2
  return {
    pieces: [`M -2 ${f(top)} H 166 L 121 ${f(bottom)} H -2 Z`, `M 172 ${f(top)} H 230 L 185 ${f(bottom)} H 127 Z`],
    chevrons: [98, 108, 118].map((tip) => `M ${tip - 6} ${f(mid - 6)} L ${tip} ${f(mid)} L ${tip - 6} ${f(mid + 6)}`),
    top,
    bottom,
  }
}

// ---------- The road on the sky side ----------
// One 10 px navy track: it comes out from under the stripe 48 px above the first stop, turns down at 45 degrees into a
// spine 67 px left of the cards, runs down the spine and turns into the last stop. Every other stop branches off the
// spine at 45 degrees (6 px thick for a project, 4 px for a plain stop). Each stop ends in a 14 px square 6 px left of
// its card: the project's route colour, or white for a plain stop. Years sit left of the spine (in the page's HTML).
export const ABOUT_ROAD = {
  SPINE: 67,
  SQUARE_GAP: 6,
  SQUARE: 14,
  ENTRY: 48,
  BEND: 24,
}
export function aboutRoad(L: AboutLayout) {
  if (!L.stops.length) return null
  const spine = L.cardLeft - ABOUT_ROAD.SPINE
  const sq = L.cardLeft - ABOUT_ROAD.SQUARE_GAP - ABOUT_ROAD.SQUARE / 2 // squares' centre
  const b = ABOUT_ROAD.BEND
  const first = L.stops[0]!.mid
  const last = L.stops[L.stops.length - 1]!.mid
  const y0 = first - ABOUT_ROAD.ENTRY
  const start = stripeRight(L, y0) - 24 // starts under the stripe; the layer is clipped at the stripe's edge
  const main = `M ${f(start)} ${f(y0)} H ${f(spine - b)} L ${f(spine)} ${f(y0 + b)} V ${f(last - b)} L ${f(spine + b)} ${f(last)} H ${f(sq)}`
  const length = spine - b - start + 2 * b * Math.SQRT2 + (last - b - (y0 + b)) + (sq - spine - b)
  const branches = L.stops.slice(0, -1).map((s) => ({
    d: `M ${f(spine)} ${f(s.mid - b)} L ${f(spine + b)} ${f(s.mid)} H ${f(sq)}`,
    width: s.color ? 6 : 4,
  }))
  const squares = L.stops.map((s) => ({
    x: sq - ABOUT_ROAD.SQUARE / 2,
    y: s.mid - ABOUT_ROAD.SQUARE / 2,
    color: s.color ?? '#FFFFFF',
  }))
  return { main, length, branches, squares }
}

// ---------- Bands on the sky side, bottom right ----------
// E (white) and F (night) rise from the bottom of the window as quarter circles round one centre, 40 px left of the
// contact plate, and run right to the window edge: E's top 20 px above the plate, F's 96 px lower. G is an orange
// quarter circle in the corner (radius 70 px) with the label "zn.02". F and G have a white border (drawn as a white
// stroke under their fill). E's foot never comes nearer than 24 px to the stripe, so on narrower windows the bands
// sit lower. In F, a year ruler: "[ 2021 to 2026 ]", thick from 2021 to 2025, thin to 2026, a tick every quarter year,
// and an orange marker at 2026.
export function aboutBands(L: AboutLayout) {
  const P = L.plate
  if (!P) return null
  const cx = P.left - 40
  const rE = Math.min(L.h - (P.top - 20), cx - (stripeRight(L, L.h) + 24))
  if (rE < 160) return null
  const rF = rE - 96
  const gx = L.w - 148
  const rG = 70
  const arc = (r: number, x: number) =>
    `M ${f(x - r)} ${f(L.h + 2)} V ${f(L.h)} A ${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(L.h - r)} H ${f(L.w + 2)} V ${f(L.h + 2)} Z`

  // Ruler: from 48 px inside F's curved edge to 54 px before G's white border, at the height of its label.
  const textY = L.h - 50
  const fLeft = cx - Math.sqrt(rF * rF - 50 * 50)
  const gLeft = gx - Math.sqrt(rG * rG - 50 * 50)
  const x0 = fLeft + 48
  const x1 = gLeft - 10 - 44
  let ruler = null
  if (x1 - x0 >= 200) {
    const X = (year: number) => x0 + ((year - 2021) / 5) * (x1 - x0)
    let ticks = ''
    for (let q = 0; q <= 20; q++)
      ticks += `M ${f(X(2021 + q / 4))} ${f(L.h - 32)} V ${f(L.h - (q % 4 === 0 ? 20 : 27))} `
    ruler = {
      textY,
      x0,
      thick: { x: x0, y: L.h - 38, w: X(2025) - x0 },
      thin: `M ${f(X(2025))} ${f(L.h - 36)} H ${f(x1)}`,
      ticks,
      marker: `M ${f(x1 - 6)} ${f(L.h - 48)} l 6 8 l 6 -8 Z`,
      end: x1 + 12,
    }
  }
  return {
    E: arc(rE, cx),
    F: arc(rF, cx),
    G: arc(rG, gx),
    label: { x: L.w - 128, y: L.h - 51, text: 'zn.02' } as Label,
    ruler,
  }
}

// ---------- Wire ring (obj.02), bottom-left corner on white ----------
// The ring (wireRing in wireframe-shapes.ts, radius 1, tube 0.317) is drawn by WireframeObject.vue, centred 40 px from
// the left edge and 32 px below the bottom of the hero, so only its top-right part shows. 300 px per shape unit at 1440
// px wide and above, down to 85% of that. TILT: the viewer looks at the flat ring from 30 degrees below its plane
// (negative tilt), so the near half of the ring is the upper half, the part on screen.
// Callout, as on home's globe: an orange dot on the orange outer line, 60 degrees round from the right, a leader going
// up-right at 45 degrees to the height of the text, then flat for 12 px, and two lines of text, 8 px above the ring.
export const ABOUT_RING = { TILT: -30, SECONDS: 90, R: 1, TUBE: 0.317 }
export function aboutRing(L: Size) {
  const k = Math.min(1, Math.max(0.85, L.w / 1440))
  const px = 300 * k // pixels per shape unit
  const cx = 40
  const cy = L.h + 32
  const s = Math.sin(Math.abs(ABOUT_RING.TILT) * DEG) // how much of the ring's depth shows as height
  const outer = ABOUT_RING.R + ABOUT_RING.TUBE
  const phi = 60 * DEG
  const dot: Pt = [cx + outer * px * Math.cos(phi), cy - outer * px * s * Math.sin(phi)]
  const top = cy - (ABOUT_RING.R * s + ABOUT_RING.TUBE) * px // the highest point of the ring
  const ty = top - 8 - 28 // top of the callout text (two lines of 14 px)
  const midY = ty + 7
  const bendX = dot[0] + (dot[1] - midY)
  const tx = bendX + 16
  // WireframeObject's drawing box: a square as wide as the shape's farthest point (outer x 100 units) plus 6 units each
  // side, rounded up; 100 units = 1 shape unit = px pixels.
  const half = Math.ceil(outer * 100 + 6)
  return {
    cx,
    cy,
    size: ((2 * half) / 100) * px,
    top,
    dot,
    leader: `M ${f(dot[0])} ${f(dot[1])} L ${f(bendX)} ${f(midY)} H ${f(tx - 4)}`,
    text: { x: tx, y: ty },
    bottom: ty + 28,
  }
}
