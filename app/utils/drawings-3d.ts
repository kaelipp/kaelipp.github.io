// The four case drawings in the 3D view: isometric line drawings, from the REZ board sketch
// (sketches/case-drawings-rez/drawings.js, chosen 2026-12-16; no colour options, field names in navy). drawing3d()
// returns the inside of a 480 x 320 <svg> as text; CaseDrawing.vue puts it on the page.
//
// Isometric: x runs right-down at 30 degrees, y runs left-down at 30 degrees, z runs straight up; every unit along x, y
// or z is the same length on screen. A scene's P(x, y, z) turns a point of the scene into a point of the drawing. A
// drawing can hold several scenes (an object hanging from the ceiling, or standing apart, gets its own origin); they
// share the angles and the scale k, so they read as one space.
// Boxes are drawn with three visible faces (top, the +x side, the +y side), filled with the panel's sky so they hide
// what is behind them; the three hidden back edges can be shown as dotted lines.
//
// Every part carries its own colours as attributes (stroke, fill), not as classes: the pen (case-plot.ts) reads them
// to know what to draw, and an orange stroke while drawing is how it tells white lines apart. The roles:
//   fc  a face (filled, no line)        hx  a hatched face (the shaded side)     e2  outer edge (2.2)   e1  inner edge
//   hid a hidden edge, dotted           l   a detail line (1)   p  a part line (1.4)   t  a title line (2.4)
//   f   a white mark   led a mint light   rec an alert mark   alertf an alert face   ant an antenna   ftx text on a face
//   k   a connecting line, kh its head, kd dashed (wireless)
//   ld  a label's leader and bracket    node the square where a leader touches its object    tag  the main object's name
// The main object (data-hero) gets an orange plate under it (a copy of its faces, 6 units down along the stripes'
// slant) and corner brackets around it (8 units out from its outline, arms 14 long).
import { indices as range, round1 as r1, type CaseSlug, type LabelSize } from './case-drawing-kit.ts'

type XY = [number, number]
type XYZ = [number, number, number]
type Face = (u: number, v: number) => XYZ

const SKY = '#66B1E0'
const WHITE = '#FFFFFF'
const INK = '#10243D'
const ACCENT = '#FF7A2F'
const ALERT = '#F0285F'
const MINT = '#6FF0C8'
// Where the hatch pattern's id goes; drawing3d() writes in the real one (each drawing on a page needs its own).
const HATCH = '%hatch%'

type Attrs = Record<string, string>
const ROUND: Attrs = { 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
const stroke = (colour: string, width: number, more: Attrs = {}): Attrs => ({ stroke: colour, 'stroke-width': String(width), ...more })
const ROLES: Record<string, Attrs> = {
  fc: { fill: SKY },
  e2: stroke(WHITE, 2.2, { 'stroke-linejoin': 'round' }),
  e1: stroke(WHITE, 1.2, ROUND),
  hid: stroke(WHITE, 1, { 'stroke-dasharray': '1.2 3.2', 'stroke-linecap': 'round' }),
  p: stroke(WHITE, 1.4, ROUND),
  t: stroke(WHITE, 2.4, { 'stroke-linecap': 'round' }),
  l: stroke(WHITE, 1, ROUND),
  tk: stroke(WHITE, 1.4, ROUND),
  f: { fill: WHITE },
  led: { fill: MINT },
  rec: { fill: ALERT },
  ant: stroke(WHITE, 3.2, { 'stroke-linecap': 'round' }),
  k: stroke(WHITE, 2.2, ROUND),
  kh: { fill: WHITE },
  ld: stroke(INK, 1, { 'stroke-linejoin': 'miter' }),
  node: { 'data-node': '', fill: INK, stroke: WHITE, 'stroke-width': '1' },
  tagbox: { 'data-tagbox': '', fill: INK },
  text: { class: 'font-mono', fill: INK },
  ftx: { class: 'font-mono', fill: INK },
  tagtext: { class: 'font-mono', fill: WHITE },
}
// Roles that change one or two things of the role before them ("fc hx", "k kd").
const MODIFIERS: Record<string, Attrs> = {
  hx: { fill: `url(#${HATCH})` },
  alertf: { fill: ALERT },
  'k-thin': { 'stroke-width': '1.4' },
  'k-cable': { 'stroke-width': '1.8' },
  kd: { 'stroke-dasharray': '5 5', 'stroke-linecap': 'butt', 'stroke-width': '1.8' },
}
// The attributes for a list of roles, as text for an element's tag. An unknown role is a mistake in this file.
function paint(roles: string): string {
  const attrs: Attrs = {}
  for (const role of roles.split(/\s+/).filter(Boolean)) {
    const a = ROLES[role] ?? MODIFIERS[role]
    if (!a) throw new Error(`drawings-3d: unknown role "${role}"`)
    Object.assign(attrs, a)
  }
  return Object.entries(attrs)
    .map(([k, v]) => (v === '' ? k : `${k}="${v}"`))
    .join(' ')
}

// While the main object is being drawn: every point it is drawn through (its outline, for the corner brackets) and
// every face (for the plate).
let hero: { pts: XY[]; faces: string[] } | null = null

function heroGroup(name: string, draw: () => string): string {
  hero = { pts: [], faces: [] }
  const inside = draw()
  const { pts, faces } = hero
  hero = null
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const pad = 8
  const arm = 14
  const x0 = r1(Math.min(...xs) - pad)
  const y0 = r1(Math.min(...ys) - pad)
  const x1 = r1(Math.max(...xs) + pad)
  const y1 = r1(Math.max(...ys) + pad)
  const plate = `<g data-plate transform="translate(-3.3 6)">${faces.map((d) => `<path fill="${ACCENT}" d="${d}"/>`).join('')}</g>`
  const d = `M${x0} ${r1(y0 + arm)} V${y0} H${r1(x0 + arm)} M${r1(x1 - arm)} ${y0} H${x1} V${r1(y0 + arm)} M${x1} ${r1(y1 - arm)} V${y1} H${r1(x1 - arm)} M${r1(x0 + arm)} ${y1} H${x0} V${r1(y1 - arm)}`
  const brackets = `<path data-brackets stroke="${INK}" stroke-width="2.2" stroke-linecap="square" d="${d}"/>`
  return `<g data-hero data-name="${name}">${plate}${inside}${brackets}</g>`
}

const C = Math.cos(Math.PI / 6)

interface BoxOpts {
  x: number
  y: number
  z?: number
  w: number
  d: number
  h: number
  shade?: 'x' | 'y'
  hidden?: boolean
  fy?: string
  fx?: string
  ft?: string
}

// One scene: every helper works in the scene's own x, y, z, placed at screen origin (ox, oy), scaled by k.
function scene(ox: number, oy: number, k = 1) {
  const P = (x: number, y: number, z = 0): XY => {
    const p: XY = [ox + (x - y) * C * k, oy + ((x + y) * 0.5 - z) * k]
    if (hero) hero.pts.push([r1(p[0]), r1(p[1])])
    return p
  }
  const xy = (p: XY) => `${r1(p[0])} ${r1(p[1])}`
  const poly = (...q: XYZ[]) => `M${q.map((v) => xy(P(...v))).join(' L')} Z`
  const line = (...q: XYZ[]) => `M${q.map((v) => xy(P(...v))).join(' L')}`

  // A box from (x, y, z), w along x, d along y, h up. shade: which side is hatched ('x' or 'y'); hidden: show the
  // three back edges dotted; ft, fx, fy: an extra role for the top, the +x side or the +y side (alertf).
  function box({ x, y, z = 0, w, d, h, shade, hidden, fy = '', fx = '', ft = '' }: BoxOpts) {
    const X = x + w
    const Y = y + d
    const Z = z + h
    const face = (roles: string, path: string) => {
      if (hero) hero.faces.push(path)
      return `<path ${paint(roles)} d="${path}"/>`
    }
    let s = face(`fc ${ft}`, poly([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]))
    s += face(`fc${shade === 'x' ? ' hx' : ''} ${fx}`, poly([X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]))
    s += face(`fc${shade === 'y' ? ' hx' : ''} ${fy}`, poly([x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]))
    if (hidden) s += `<path ${paint('hid')} d="${line([x, y, z], [X, y, z])} ${line([x, y, z], [x, Y, z])} ${line([x, y, z], [x, y, Z])}"/>`
    s += `<path ${paint('e1')} d="${line([X, y, Z], [X, Y, Z], [x, Y, Z])} ${line([X, Y, Z], [X, Y, z])}"/>`
    s += `<path ${paint('e2')} d="${poly([x, y, Z], [X, y, Z], [X, y, z], [X, Y, z], [x, Y, z], [x, Y, Z])}"/>`
    return s
  }
  // Faces as flat planes, for drawing on: onY(Y) is the +y side at Y, (u, v) = (x, z); onX(X): (u, v) = (y, z);
  // onZ(Z): the top at height Z, (u, v) = (x, y).
  const onY = (Y: number): Face => (u, v) => [u, Y, v]
  const onX = (X: number): Face => (u, v) => [X, u, v]
  const onZ = (Z: number): Face => (u, v) => [u, v, Z]
  const rect = (f: Face, u0: number, v0: number, u1: number, v1: number, roles: string) =>
    `<path ${paint(roles)} d="${poly(f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1))}"/>`
  const seg = (f: Face, roles: string, ...uv: XY[]) => `<path ${paint(roles)} d="${line(...uv.map(([u, v]) => f(u, v)))}"/>`
  const ring = (f: Face, cu: number, cv: number, r: number, roles: string, n = 28) => {
    const q = Array.from({ length: n }, (_, i) => f(cu + r * Math.cos((i / n) * 2 * Math.PI), cv + r * Math.sin((i / n) * 2 * Math.PI)))
    return `<path ${paint(roles)} d="${poly(...q)}"/>`
  }
  // Text printed on a +y side: its letters run along x and stand upright.
  const faceText = (Y: number, u: number, v: number, str: string, size: number) => {
    const [e, f] = P(u, Y, v)
    return `<text ${paint('ftx')} transform="matrix(${r1(C * k * 1000) / 1000} ${r1(0.5 * k * 1000) / 1000} 0 ${k} ${r1(e)} ${r1(f)})" style="font-size:${size / k}px"><tspan>${str}</tspan></text>`
  }
  // A straight arrow along x, at height z: line, then a solid head standing in the plane of the line.
  function arrowX(x1: number, x2: number, y: number, z: number, opts: { packets?: boolean; name?: string } = {}) {
    const hl = 11
    let s = `<g data-link data-name="${opts.name || 'arrow'}"><path ${paint(`k${opts.packets ? ' k-thin' : ''}`)} d="${line([x1, y, z], [x2 - hl, y, z])}"/>`
    s += `<path ${paint('kh')} d="${poly([x2, y, z], [x2 - hl, y, z + 5], [x2 - hl, y, z - 5])}"/>`
    if (opts.packets) for (let t = x1 + 6; t < x2 - hl - 6; t += 11) s += box({ x: t, y: y - 2.5, z: z - 2.5, w: 5, d: 5, h: 5 })
    return s + '</g>'
  }
  return { P, xy, poly, line, box, onY, onX, onZ, rect, seg, ring, faceText, arrowX }
}

// A label: from a square node on the object (at), through corners (via: a point or a list), to (lx, y). The text
// stands in a bracket (a base line with short upturned ends); several lines stack upwards.
// tag: the main object's name, white in a navy box; the leader meets the box's lower or upper edge at lx, or with
// side ('left' / 'right') runs straight across to that edge, the box centred on the node's height.
interface LabelOpts {
  lines: string[]
  at: XY
  via?: XY | XY[]
  lx?: number
  y?: number
  x0?: number
  xe?: number
  tag?: boolean
  side?: 'left' | 'right'
}
function label(o: LabelOpts, fs: LabelSize) {
  const cw = fs * 0.6
  const lh = fs * 1.25
  const w = Math.max(...o.lines.map((s) => s.length)) * cw
  const n = o.lines.length
  const x0 = o.x0 !== undefined ? o.x0 : o.xe! - w
  const pts: XY[] = o.via ? (Array.isArray(o.via[0]) ? (o.via as XY[]) : [o.via as XY]) : []
  const vias = pts.map(([x, y]) => ` L${r1(x)} ${r1(y)}`).join('')
  const at = `${r1(o.at[0])} ${r1(o.at[1])}`
  const node = `<rect ${paint('node')} x="${r1(o.at[0] - 2.75)}" y="${r1(o.at[1] - 2.75)}" width="5.5" height="5.5"/>`
  const span = (base: number) => o.lines.map((s, i) => `<tspan x="${r1(x0)}" y="${r1(base - (n - 1 - i) * lh)}">${s}</tspan>`).join('')
  if (o.tag) {
    const base = o.side ? o.at[1] + ((n - 1) * lh + fs * 0.78) / 2 : o.y! - 4
    const top = base - (n - 1) * lh - fs * 0.78 - 5
    const bottom = base + 5
    const box = `<rect ${paint('tagbox')} x="${r1(x0 - 6)}" y="${r1(top)}" width="${r1(w + 12)}" height="${r1(bottom - top)}"/>`
    const d = o.side
      ? `M${at} H${r1(o.side === 'right' ? x0 + w + 6 : x0 - 6)}`
      : `M${at}${vias} L${r1(o.lx!)} ${r1(o.at[1] < top ? top : bottom)}`
    return `<g data-label data-tag data-name="${o.lines.join(' ')}"><path ${paint('ld')} d="${d}"/>${node}${box}<text ${paint('tagtext')} style="font-size:${fs}px">${span(base)}</text></g>`
  }
  const ux0 = Math.min(x0 - 3, o.lx!)
  const ux1 = Math.max(x0 + w + 3, o.lx!)
  const d = `M${at}${vias} L${r1(o.lx!)} ${r1(o.y!)} M${r1(ux0)} ${r1(o.y! - 4)} V${r1(o.y!)} H${r1(ux1)} V${r1(o.y! - 4)}`
  return `<g data-label data-name="${o.lines.join(' ')}"><path ${paint('ld')} d="${d}"/>${node}<text ${paint('text')} style="font-size:${fs}px">${span(o.y! - 4)}</text></g>`
}

// ── 01 site-health-checker: up to 10 pages → 8 checks → report by priority ──────────────────────────────────────
function run(fs: LabelSize) {
  const S = scene(124, 118, 1.08)
  const { box, onY, onZ, rect, seg, ring, arrowX, P } = S
  let s = ''
  // Ten pages standing one behind another; the front one has a browser bar, a title, text and a picture.
  s += '<g data-name="pages">'
  for (let k = 9; k >= 1; k--) s += box({ x: 0, y: 37 - 4 * k, w: 44, d: 3, h: 72, shade: 'x' })
  s += box({ x: 0, y: 37, w: 44, d: 3, h: 72, shade: 'x' })
  const fp = onY(40)
  s += seg(fp, 'l', [0, 63], [44, 63])
  s += range(3).map((i) => ring(fp, 4.5 + i * 4.5, 67.5, 1.3, 'f', 10)).join('')
  s += seg(fp, 't', [6, 55], [30, 55])
  s += seg(fp, 'l', [6, 48], [38, 48]) + seg(fp, 'l', [6, 43], [34, 43]) + seg(fp, 'l', [6, 38], [38, 38])
  s += rect(fp, 6, 8, 22, 26, 'p') + seg(fp, 'l', [26, 22], [38, 22]) + seg(fp, 'l', [26, 16], [35, 16])
  s += '</g>'
  // One request a second: small cubes at even gaps on the way in.
  s += arrowX(50, 104, 24, 64, { packets: true, name: 'requests' })
  // The main object: a standing panel of eight checks, ticked, on a low base.
  s += heroGroup('checks', () => {
    let h = box({ x: 104, y: 10, w: 68, d: 28, h: 6, hidden: true })
    h += box({ x: 110, y: 18, z: 6, w: 56, d: 12, h: 96, shade: 'x', hidden: true })
    const hp = onY(30)
    h += seg(hp, 't', [118, 92], [140, 92])
    h += ring(hp, 158, 92, 2.2, 'led', 12)
    range(8).forEach((i) => {
      const v = 80 - i * 9.4
      h += rect(hp, 118, v - 3.2, 124.5, v + 3.2, 'p')
      h += seg(hp, 'tk', [119.5, v], [121, v - 1.8], [123.4, v + 2.2])
      h += seg(hp, 'l', [129, v], [i % 3 === 1 ? 148 : 158, v])
    })
    return h
  })
  s += arrowX(172, 210, 20, 12, { name: 'to report' })
  // The report, lying flat: five findings ordered by priority, each with a bar as tall as its priority; the two
  // highest in the alert colour. The top right corner is folded.
  s += '<g data-name="report">'
  s += box({ x: 212, y: 4, w: 52, d: 44, h: 3, shade: 'y' })
  const rp = onZ(3)
  s += seg(rp, 'p', [252, 4], [252, 16], [264, 16])
  s += seg(rp, 't', [218, 10], [240, 10])
  ;[3, 3, 2, 1, 1].forEach((r, i) => {
    const y = 18 + i * 6.5
    s += seg(rp, 'l', [228, y], [258 - (i % 2) * 8, y])
    const hot = r === 3 ? 'alertf' : ''
    s += box({ x: 218, y: y - 2.2, z: 3, w: 4.4, d: 4.4, h: r * 6, ft: hot, fx: hot, fy: hot })
  })
  s += '</g>'
  const node1 = P(80.5, 24, 61.5)
  s += label({ lines: ['up to 10 pages'], at: P(0, 40, 62), via: [60, P(0, 40, 62)[1]], lx: 60, y: 28, x0: 10 }, fs)
  s += label({ lines: ['1 request / s'], at: node1, via: [[node1[0], 172], [150, 172]], lx: 150, y: 206, xe: 150 }, fs)
  s += label({ lines: ['8 checks'], tag: true, at: P(112, 19, 102), lx: P(112, 19, 102)[0], y: 26, xe: 238 }, fs)
  const node2 = P(264, 4, 3)
  s += label({ lines: ['report,', 'by priority'], at: node2, lx: node2[0], y: 226, xe: 466 }, fs)
  return s
}

// ── 02 server-room internship: rack, switch, CCTV, temperature log ─────────────────────────────────────────────
function rack(fs: LabelSize) {
  const k = 1.05
  const S = scene(250, 165, k)
  const { box, onY, onZ, rect, seg, ring, P, xy } = S
  let s = ''
  // Temperature log: a clipboard standing on the left, its sheet ruled into a table.
  const T = scene(40, 205, k)
  s += '<g data-name="temperature log">'
  s += T.box({ x: 0, y: 0, w: 50, d: 4, h: 72, shade: 'x' })
  const cp = T.onY(4)
  s += T.rect(cp, 4, 4, 46, 62, 'p')
  s += T.seg(cp, 't', [9, 55], [30, 55])
  range(6).forEach((i) => (s += T.seg(cp, 'l', [9, 47 - i * 6.5], [41, 47 - i * 6.5])))
  s += T.seg(cp, 'l', [24, 50], [24, 12])
  s += T.box({ x: 16, y: -1, z: 66, w: 18, d: 7, h: 12 })
  s += '</g>'
  // Rack: a tall cabinet with eight units on its front, a hatched side, a vented cap on top, feet below.
  const kinds = ['server', '1u', 'server', '1u', 'blank', 'patch', 'storage', '1u']
  const heights: Record<string, number> = { server: 18, '1u': 9, blank: 9, patch: 9, storage: 18 }
  const units: { kind: string; v0: number; v1: number }[] = []
  s += heroGroup('rack', () => {
    let h = box({ x: 2, y: 40, w: 8, d: 6, h: 6 }) + box({ x: 46, y: 40, w: 8, d: 6, h: 6 })
    h += box({ x: 0, y: 0, z: 6, w: 56, d: 48, h: 120, shade: 'x', hidden: true })
    h += box({ x: -2, y: -2, z: 126, w: 60, d: 52, h: 8 })
    const front = onY(48)
    h += seg(front, 'l', [4, 9], [4, 123]) + seg(front, 'l', [52, 9], [52, 123])
    let v = 122
    kinds.forEach((kind) => {
      const uh = heights[kind]!
      const v0 = v - uh
      units.push({ kind, v0, v1: v })
      h += rect(front, 7, v0, 49, v, 'p')
      if (kind !== 'blank' && kind !== 'patch') h += ring(front, 11, v - 4, 1.6, 'led', 10)
      if (kind !== 'blank') h += rect(front, 40, v - 6, 46, v - 3, 'f')
      if (kind === 'server') range(4).forEach((i) => (h += rect(front, 15 + i * 6, v0 + 3, 19 + i * 6, v - 3, 'l')))
      if (kind === 'storage') range(4).forEach((i) => (h += rect(front, 15 + i * 6, v0 + 2.5, 19 + i * 6, v0 + 8, 'l') + rect(front, 15 + i * 6, v0 + 10, 19 + i * 6, v0 + 15.5, 'l')))
      if (kind === '1u') h += seg(front, 'l', [16, v - 4.5], [34, v - 4.5])
      if (kind === 'patch') range(8).forEach((i) => (h += rect(front, 10 + i * 3.6, v - 6.5, 12.4 + i * 3.6, v - 3.5, 'f')))
      v = v0 - 2
    })
    range(5).forEach((i) => (h += seg(onZ(134), 'l', [8 + i * 9, 8], [8 + i * 9, 40])))
    return h
  })
  // Cables: from three patch ports, down the rack's front to its lower right corner, then out to the switch.
  const patch = units.find((u) => u.kind === 'patch')!
  const cables = [0, 1, 2].map((i) => {
    const xs = 14.8 + 7.2 * i
    const a = P(xs, 48, patch.v0 + 3)
    const c1 = P(xs, 48, 12 - i * 1.2)
    const c2 = P(44, 48, 9 - i * 1.2)
    const m = P(55, 48, 8 - 1.2 * i)
    const b = P(125 + 17 * i, 72, 7)
    const c: XY = [m[0] + 12, b[1] + 4]
    const mid: XY = [0.25 * m[0] + 0.5 * c[0] + 0.25 * b[0], 0.25 * m[1] + 0.5 * c[1] + 0.25 * b[1]]
    return { a, c1, c2, m, b, c, mid }
  })
  s += '<g data-name="cables">'
  cables.forEach(({ a, c1, c2, m, b, c }) => (s += `<path ${paint('k k-cable')} d="M${xy(a)} C${xy(c1)} ${xy(c2)} ${xy(m)} Q${xy(c)} ${xy(b)}"/>`))
  s += '</g>'
  // Network switch on the floor: a flat box, eight ports and three lights on its front.
  s += '<g data-name="network switch">'
  s += box({ x: 116, y: 52, w: 80, d: 20, h: 14, shade: 'x' })
  const sf = onY(72)
  range(8).forEach((i) => (s += rect(sf, 122 + i * 8.5, 3, 128 + i * 8.5, 10, 'p')))
  range(3).forEach((i) => (s += ring(sf, 191, 11 - i * 3.5, 1.1, 'led', 8)))
  s += '</g>'
  // CCTV: a bullet camera under a ceiling plate, its hooded lens facing down the room towards the rack.
  const V = scene(395, 82, k)
  s += '<g data-name="CCTV">'
  s += V.box({ x: 4, y: 6, z: 4, w: 16, d: 44, h: 16, shade: 'x' })
  s += V.box({ x: 2, y: 2, z: 20, w: 20, d: 52, h: 4 })
  s += V.box({ x: 9, y: 9, z: 24, w: 6, d: 6, h: 20 })
  s += V.box({ x: 0, y: 0, z: 44, w: 24, d: 24, h: 4 })
  const lens = V.onY(50)
  s += V.ring(lens, 12, 12, 5.5, 'p') + V.ring(lens, 12, 12, 2.4, 'l')
  s += V.ring(V.onX(20), 14, 16, 1.4, 'rec', 8)
  s += '</g>'
  const tagAt = P(-2, 30, 134)
  s += label({ lines: ['server rack'], tag: true, side: 'right', at: tagAt, xe: tagAt[0] - 46 }, fs)
  const led = P(11, 48, units[0]!.v1 - 4)
  s += label({ lines: ['indicator lights'], at: led, lx: 170, y: led[1], x0: 10 }, fs)
  const clip = T.P(25, 2.5, 78)
  s += label({ lines: ['temperature log,', 'daily'], at: clip, lx: clip[0], y: clip[1] - 13, x0: 10 }, fs)
  const tagNode = P(43, 48, units[7]!.v1 - 4.5)
  s += label({ lines: ['labels'], at: tagNode, lx: 300, y: tagNode[1], x0: 304 }, fs)
  const cab = cables[1]!.mid
  s += label({ lines: ['cables'], at: cab, lx: cab[0], y: 312, xe: cab[0] - 8 }, fs)
  const sw = P(196, 52, 14)
  s += label({ lines: ['network', 'switch'], at: sw, via: [396, sw[1]], lx: 396, y: 254, x0: 400 }, fs)
  const cam = V.P(12, 50, 4)
  s += label({ lines: ['CCTV'], at: cam, lx: cam[0], y: 144, x0: cam[0] + 4 }, fs)
  return s
}

// ── 03 IoT pentester: Raspberry Pi 4 linked to a test WiFi network, an ESP32 BLE device and an NFC card ─────────
function device(fs: LabelSize) {
  const k = 1.2
  const S = scene(206, 115, k)
  const { box, onZ, onX, ring, rect, seg, P, xy } = S
  const R = scene(66, 88, k)
  const E = scene(405, 82, k)
  const N = scene(410, 250, k)
  let s = ''
  // Wireless links first, so the objects sit over their ends.
  const dash = (a: XY, b: XY, bend: XY, name: string) => `<g data-link data-name="${name}"><path ${paint('k kd')} d="M${xy(a)} Q${xy(bend)} ${xy(b)}"/></g>`
  s += dash(P(0, 30, 4), R.P(31, 0, 0), [140, 150], 'to WiFi')
  s += dash(P(100, 10, 4), E.P(-28, 14, 0), [360, 140], 'to ESP32')
  s += dash(P(118, 56, 4), N.P(-33, 21, 1), [318, 262], 'to NFC')
  // Router: a flat box, two antennas, lights on its front, the signal drawn as arcs.
  s += '<g data-name="router">'
  s += R.box({ x: -31, y: -15, w: 62, d: 30, h: 14, shade: 'x' })
  ;[-25, 25].forEach((x) => (s += `<path ${paint('ant')} d="${R.line([x, -9, 14], [x, -9, 32])}"/>`))
  const rf = R.onY(15)
  range(4).forEach((i) => (s += R.ring(rf, -24 + i * 6, 7, 1.3, 'led', 8)))
  s += R.seg(rf, 'l', [2, 7], [22, 7])
  const c = R.P(0, 0, 18)
  ;[7, 13, 19].forEach((r) => (s += `<path ${paint('p')} d="M${xy([c[0] - r * 0.8, c[1] - r * 0.6])} A${r} ${r} 0 0 1 ${xy([c[0] + r * 0.8, c[1] - r * 0.6])}"/>`))
  s += '</g>'
  // ESP32: a small board with its metal module, a zigzag antenna and pins along both long edges.
  s += '<g data-name="ESP32">'
  s += E.box({ x: -28, y: -14, w: 56, d: 28, h: 3, shade: 'y' })
  s += E.box({ x: -16, y: -10, z: 3, w: 26, d: 20, h: 4 })
  s += E.seg(E.onZ(3), 'p', [15, -10], [18, -6], [15, -2], [18, 2], [15, 6], [18, 10])
  range(10).forEach((i) => (s += E.ring(E.onZ(3), -24 + i * 5, -12, 0.9, 'f', 6) + E.ring(E.onZ(3), -24 + i * 5, 12, 0.9, 'f', 6)))
  s += '</g>'
  // NFC card, lying flat: chip, coil, contactless sign.
  s += '<g data-name="nfc card">'
  s += N.box({ x: -33, y: -21, w: 66, d: 42, h: 2, shade: 'y' })
  const nt = N.onZ(2)
  s += N.rect(nt, -25, -11, -11, 1, 'p') + N.seg(nt, 'l', [-25, -5], [-11, -5], [-18, -5], [-18, -11])
  ;[0, 5, 10].forEach((d) => (s += N.rect(nt, -5 + d, -15 + d, 25 - d, 15 - d, 'l')))
  s += '</g>'
  // The main object: the Raspberry Pi 4 board with its chips, pin header, ports and mounting holes.
  s += heroGroup('raspberry pi', () => {
    let h = box({ x: 0, y: 0, w: 112, d: 74, h: 4, shade: 'y', hidden: true })
    const bt = onZ(4)
    ;[[5, 5], [63, 5], [5, 69], [63, 69]].forEach(([u, v]) => (h += ring(bt, u!, v!, 2.3, 'l', 12)))
    h += box({ x: 12, y: 4, z: 4, w: 72, d: 9, h: 6 })
    range(18).forEach((i) => (h += ring(onZ(10), 15 + i * 3.9, 6.6, 0.8, 'f', 6) + ring(onZ(10), 15 + i * 3.9, 10.4, 0.8, 'f', 6)))
    h += box({ x: 38, y: 26, z: 4, w: 22, d: 22, h: 3 })
    h += seg(onZ(7), 'l', [42, 37], [56, 37])
    h += box({ x: 66, y: 28, z: 4, w: 14, d: 18, h: 2 })
    h += box({ x: 16, y: 64, z: 4, w: 10, d: 12, h: 4 }) + box({ x: 30, y: 64, z: 4, w: 10, d: 12, h: 4 })
    ;[[4, 20, 14], [26, 42, 16], [48, 64, 16]].forEach(([y0, y1, ph]) => {
      h += box({ x: 92, y: y0!, z: 4, w: 26, d: y1! - y0!, h: ph!, shade: 'x' })
      h += rect(onX(118), y0! + 3, 7, y1! - 3, 4 + ph! - 3, 'p')
    })
    return h
  })
  const tip = R.P(25, -9, 32)
  s += label({ lines: ['test WiFi network'], at: tip, lx: tip[0], y: 22, x0: 12 }, fs)
  const esp = E.P(0, -14, 3)
  s += label({ lines: ['ESP32', 'BLE device'], at: esp, lx: esp[0], y: 48, x0: 372 }, fs)
  const pi = P(10, 70, 4)
  s += label({ lines: ['Raspberry', 'Pi 4'], tag: true, at: pi, via: [100, pi[1]], lx: 100, y: 262, x0: 20 }, fs)
  const card = N.P(33, 21, 0)
  s += label({ lines: ['NFC card'], at: card, lx: card[0], y: 310, xe: card[0] - 4 }, fs)
  return s
}

// ── 04 WordPress maintenance: article → Yoast fields (keyword, slug, description) → search preview ───────────────
function article(fs: LabelSize) {
  const S = scene(106, 150, 1)
  const { box, onY, rect, seg, ring, arrowX, faceText, P } = S
  let s = ''
  // The article: a standing page with a bar, a title, a picture (hill and sun) and text.
  s += '<g data-name="article">'
  s += box({ x: 0, y: -5, w: 64, d: 5, h: 100, shade: 'x' })
  const af = onY(0)
  s += seg(af, 'l', [0, 91], [64, 91])
  s += range(3).map((i) => ring(af, 5 + i * 4.5, 95.5, 1.3, 'f', 10)).join('')
  s += seg(af, 't', [7, 82], [44, 82])
  s += rect(af, 7, 46, 57, 74, 'p')
  s += seg(af, 'l', [9, 48], [26, 63], [36, 54], [55, 69])
  s += ring(af, 46, 67, 3.2, 'l', 12)
  range(4).forEach((i) => (s += seg(af, 'l', [7, 36 - i * 8], [i % 2 ? 50 : 57, 36 - i * 8])))
  s += '</g>'
  s += arrowX(68, 104, -2, 74, { name: 'to fields' })
  // The main object: one card holding the three Yoast fields, their names printed on it.
  const fsz = Math.max(10, fs * 0.8)
  s += heroGroup('fields', () => {
    let h = box({ x: 104, y: -10, w: 96, d: 10, h: 112, shade: 'x', hidden: true })
    const cf = onY(0)
    h += seg(cf, 't', [112, 102], [140, 102])
    h += ring(cf, 192, 102, 2.2, 'led', 12)
    h += seg(cf, 'l', [104, 96], [200, 96])
    // Each field: its name, then its box below; spaced from the letter height, so larger text keeps its gaps.
    const cap = fsz * 0.72
    let top = 92
    ;([['keyword', 9], ['slug', 9], ['description', 18]] as const).forEach(([name, fh]) => {
      const base = top - cap
      const v1 = base - 6
      h += faceText(0, 112, base, name, fsz)
      h += rect(cf, 112, v1 - fh, 192, v1, 'p')
      h += seg(cf, 'l', [116, v1 - fh / 2], [name === 'slug' ? 150 : 170, v1 - fh / 2])
      top = v1 - fh - 4
    })
    return h
  })
  s += arrowX(204, 236, -2, 20, { name: 'to preview' })
  // Search preview: a standing panel with a search bar and one result (icon, title, two lines).
  s += '<g data-name="search preview">'
  s += box({ x: 236, y: -5, w: 78, d: 5, h: 72, shade: 'x' })
  const pf = onY(0)
  s += rect(pf, 242, 54, 308, 64, 'p')
  s += ring(pf, 300, 59, 2.6, 'l', 12) + seg(pf, 'l', [302, 57], [304.5, 54.5])
  s += ring(pf, 247, 42, 2.4, 'p', 12) + seg(pf, 'l', [253, 42], [276, 42])
  s += seg(pf, 't', [243, 32], [296, 32])
  s += seg(pf, 'l', [243, 22], [306, 22]) + seg(pf, 'l', [243, 14], [290, 14])
  s += '</g>'
  const art = P(0, 0, 72)
  s += label({ lines: ['article'], at: art, via: [84, art[1]], lx: 84, y: 110, x0: 8 }, fs)
  const card = P(115, -5, 112)
  s += label({ lines: ['Yoast fields'], tag: true, at: card, lx: card[0], y: 34, xe: 236 }, fs)
  const prev = P(314, -2.5, 72)
  s += label({ lines: ['search preview'], at: prev, lx: prev[0], y: 180, xe: 470 }, fs)
  return s
}

const DRAW: Record<CaseSlug, (fs: LabelSize) => string> = {
  'site-health-checker': run,
  'server-room-internship': rack,
  'iot-pentester': device,
  'wordpress-maintenance': article,
}

// The inside of one case's 3D drawing, at one label size. hatchId names the hatch pattern for the shaded sides; it
// must be unique on the page (two drawings with the same id would share one pattern, and hiding one hides both).
export function drawing3d(slug: CaseSlug, fs: LabelSize, hatchId: string): string {
  const defs =
    `<defs><pattern id="${hatchId}" patternUnits="userSpaceOnUse" width="4.2" height="10" patternTransform="skewX(-29)">` +
    `<rect width="4.2" height="10" fill="${SKY}"/><path d="M1 0 V10" stroke="${WHITE}" stroke-width="0.9"/></pattern></defs>`
  return defs + DRAW[slug](fs).replaceAll(HATCH, hatchId)
}
