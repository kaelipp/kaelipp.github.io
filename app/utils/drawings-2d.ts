// The four case drawings in the 2D view: flat front views, from the refined sketch (sketches/case-drawings/drawings.js,
// look A, 2026-12-15). drawing2d() returns the inside of a 480 x 320 <svg> as text; CaseDrawing.vue puts it on the page.
//
// Every part carries its own colours as attributes (stroke, fill), not as classes: the pen (case-plot.ts) reads them
// to know what to draw. The roles:
//   b   an object's body (outline, filled)       b2  a body behind another (thinner edge)
//   p   a part inside an object (1.5)            l   a fine detail line (1)
//   t   a thick title line (2.5)                 tk  a tick                f  a small white mark
//   led a mint light    rec an alert mark        ant an antenna
//   k   a connecting line, kh its arrow head, kd dashed (no cable)
//   ld  a label's leader and base line           dotc the dot where a leader touches its object
// The stripes are their own layer (CaseStripes.vue); each drawing's main object (data-hero) stands over them.
import { indices as range, type CaseSlug, type LabelSize } from './case-drawing-kit.ts'

const SKY = '#66B1E0'
const WHITE = '#FFFFFF'
const INK = '#10243D'
const ALERT = '#F0285F'
const MINT = '#6FF0C8'

type Attrs = Record<string, string>
const ROUND: Attrs = { 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
const stroke = (colour: string, width: number, more: Attrs = {}): Attrs => ({ stroke: colour, 'stroke-width': String(width), ...more })
const ROLES: Record<string, Attrs> = {
  b: { fill: SKY, ...stroke(WHITE, 2.5, { 'stroke-linejoin': 'round' }) },
  b2: { fill: SKY, ...stroke(WHITE, 1.5, { 'stroke-linejoin': 'round' }) },
  p: stroke(WHITE, 1.5, ROUND),
  t: stroke(WHITE, 2.5, { 'stroke-linecap': 'round' }),
  l: stroke(WHITE, 1, ROUND),
  tk: stroke(WHITE, 1.6, ROUND),
  f: { fill: WHITE },
  led: { fill: MINT },
  rec: { fill: ALERT },
  ant: stroke(WHITE, 4, { 'stroke-linecap': 'round' }),
  k: stroke(WHITE, 2.5, ROUND),
  kh: { fill: WHITE },
  ld: stroke(INK, 1, { 'stroke-linejoin': 'round' }),
  dotc: { 'data-node': '', fill: INK, stroke: SKY, 'stroke-width': '1.5' },
  text: { class: 'font-mono', fill: INK },
}
// Roles that change one or two things of the role before them ("k kd").
const MODIFIERS: Record<string, Attrs> = {
  'k-thin': { 'stroke-width': '1.5' },
  'k-cable': { 'stroke-width': '2' },
  kd: { 'stroke-dasharray': '6 5', 'stroke-linecap': 'butt' },
}
// The attributes for a list of roles, as text for an element's tag. An unknown role is a mistake in this file.
function paint(roles: string): string {
  const attrs: Attrs = {}
  for (const role of roles.split(/\s+/).filter(Boolean)) {
    const a = ROLES[role] ?? MODIFIERS[role]
    if (!a) throw new Error(`drawings-2d: unknown role "${role}"`)
    Object.assign(attrs, a)
  }
  return Object.entries(attrs)
    .map(([k, v]) => (v === '' ? k : `${k}="${v}"`))
    .join(' ')
}

interface LabelOpts {
  lines: string[]
  y: number
  at?: [number, number]
  via?: [number, number]
  lx?: number
  x0?: number
  xe?: number
  onHero?: boolean
}

// A label: leader from the object (at), optionally through a corner (via), to its base line at height y; the text
// stands on the base line, starting at x0 (or ending at xe). Several lines stack upwards.
function label(o: LabelOpts, fs: LabelSize) {
  const cw = fs * 0.6
  const lh = fs * 1.25
  const w = Math.max(...o.lines.map((s) => s.length)) * cw
  const x0 = o.x0 !== undefined ? o.x0 : o.xe! - w
  const base = o.y - 4
  const n = o.lines.length
  const tspans = o.lines.map((s, i) => `<tspan x="${x0}" y="${base - (n - 1 - i) * lh}">${s}</tspan>`).join('')
  const text = `<text ${paint('text')} style="font-size:${fs}px">${tspans}</text>`
  if (!o.at) return `<g data-label${o.onHero ? ' data-on-hero' : ''} data-name="${o.lines.join(' ')}">${text}</g>`
  const ux0 = Math.min(x0 - 2, o.lx!)
  const ux1 = Math.max(x0 + w + 2, o.lx!)
  const via = o.via ? ` L${o.via[0]} ${o.via[1]}` : ''
  const d = `M${o.at[0]} ${o.at[1]}${via} L${o.lx} ${o.y} H${ux0} M${o.lx} ${o.y} H${ux1}`
  return `<g data-label data-name="${o.lines.join(' ')}"><path ${paint('ld')} d="${d}"/><circle ${paint('dotc')} cx="${o.at[0]}" cy="${o.at[1]}" r="2.8"/>${text}</g>`
}

// A straight arrow to the tip (x2, y2): line, then a solid head. packets: a small square every 10 units (an even rate).
function arrow(x1: number, y1: number, x2: number, y2: number, opts: { packets?: boolean; name?: string } = {}) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const hl = 10
  const hw = 5.5
  const bx = x2 - hl * Math.cos(a)
  const by = y2 - hl * Math.sin(a)
  const nx = -Math.sin(a) * hw
  const ny = Math.cos(a) * hw
  let s = `<g data-link data-name="${opts.name || 'arrow'}"><path ${paint(`k${opts.packets ? ' k-thin' : ''}`)} d="M${x1} ${y1} L${bx} ${by}"/>`
  s += `<path ${paint('kh')} d="M${x2} ${y2} L${bx + nx} ${by + ny} L${bx - nx} ${by - ny} Z"/>`
  if (opts.packets) for (let t = x1 + 4; t < bx - 6; t += 10) s += `<rect ${paint('f')} x="${t}" y="${y1 - 3}" width="6" height="6" rx="1.2"/>`
  return s + '</g>'
}
const wireless = (d: string, name: string) => `<g data-link data-name="${name}"><path ${paint('k kd')} d="${d}"/></g>`

// ── 01 site-health-checker: up to 10 pages → 8 checks → report by priority ──────────────────────────────────────
function run(fs: LabelSize) {
  let s = ''
  // Ten pages: nine sheets behind the front one, each 3 units up and to the right.
  for (let k = 9; k >= 1; k--) s += `<rect ${paint('b2')} data-name="sheet" x="${24 + 3 * k}" y="${104 - 3 * k}" width="68" height="86" rx="2"/>`
  s += `<g data-name="front page">
    <rect ${paint('b')} x="24" y="104" width="68" height="86" rx="2"/>
    <path ${paint('l')} d="M24 115 H92"/>
    ${range(3).map((i) => `<circle ${paint('f')} cx="${30 + i * 5}" cy="109.5" r="1.5"/>`).join('')}
    <path ${paint('t')} d="M31 126 H66"/>
    <path ${paint('l')} d="M31 136 H85 M31 143 H81 M31 150 H85 M31 157 H72"/>
    <rect ${paint('p')} x="31" y="165" width="24" height="17" rx="1.5"/>
    <path ${paint('l')} d="M60 169 H85 M60 176 H79"/>
  </g>`
  // One request a second: the path carries evenly spaced requests.
  s += arrow(126, 132, 180, 132, { packets: true, name: 'requests' })
  // 8 checks: a card with a header and eight ticked rows.
  s += `<g data-hero data-name="checks">
    <rect ${paint('b')} x="184" y="96" width="84" height="140" rx="5"/>
    <path ${paint('p')} d="M184 112 H268"/>
    <path ${paint('t')} d="M193 104.5 H226"/>
    ${range(8)
      .map((i) => {
        const y = 124 + i * 14.5
        return `<rect ${paint('p')} x="193" y="${y - 5}" width="10" height="10" rx="2"/>
          <path ${paint('tk')} d="M195.6 ${y} L198.2 ${y + 2.6} L202.6 ${y - 2.8}"/>
          <path ${paint('l')} d="M210 ${y} H${i % 3 === 1 ? 246 : 258}"/>`
      })
      .join('')}
  </g>`
  s += arrow(272, 204, 330, 204, { name: 'to report' })
  // Report: a page with a folded corner; findings by priority, the top ones marked in the alert colour.
  const marks = [3, 3, 2, 1, 1]
  s += `<g data-name="report">
    <path ${paint('b')} d="M334 140 H414 L432 158 V270 H334 Z"/>
    <path ${paint('p')} d="M414 140 V158 H432"/>
    <path ${paint('t')} d="M343 153 H392"/>
    ${marks
      .map((m, j) => {
        const y = 176 + j * 19.5
        return range(m).map((n) => `<rect ${paint(m === 3 ? 'rec' : 'f')} x="${343 + n * 6}" y="${y - 5}" width="3.5" height="10" rx="1"/>`).join('') +
          `<path ${paint('l')} d="M366 ${y} H${j % 2 ? 412 : 422}"/>`
      })
      .join('')}
  </g>`
  s += label({ lines: ['up to 10 pages'], at: [85, 77], lx: 85, y: 52, x0: 40 }, fs)
  s += label({ lines: ['8 checks'], at: [210, 96], lx: 210, y: 76, xe: 204 }, fs)
  s += label({ lines: ['1 request / s'], at: [153, 132], lx: 153, y: 214, xe: 149 }, fs)
  s += label({ lines: ['report, by priority'], at: [424, 270], lx: 424, y: 294, xe: 420 }, fs)
  return s
}

// ── 02 server-room internship: rack, cables to a switch, paper temperature log, CCTV ───────────────────────────
function rack(fs: LabelSize) {
  let s = ''
  // Units, top to bottom: kind and height (a 2U unit is twice a 1U one).
  const kinds: [string, number][] = [['server', 32], ['1u', 16], ['server', 32], ['1u', 16], ['blank', 16], ['patch', 16], ['storage', 32], ['1u', 16]]
  let uy = 58
  const units = kinds.map(([kind, h]) => {
    const u = { kind, y: uy, h }
    uy += h + 4
    return u
  })
  const unit = (u: { kind: string; y: number; h: number }) => {
    const { y, h, kind } = u
    let g = `<rect ${paint('p')} x="184" y="${y}" width="88" height="${h}" rx="2"/>`
    if (kind !== 'blank') {
      g += `<circle ${paint('led')} cx="191" cy="${y + 8}" r="2.2"/>`
      g += `<rect ${paint('p')} x="250" y="${y + 4}" width="16" height="7" rx="1"/><path ${paint('l')} d="M253 ${y + 7.5} H263"/>`
    }
    if (kind === 'server') g += range(4).map((i) => `<rect ${paint('p')} x="${199 + i * 11}" y="${y + 6}" width="8" height="${h - 12}" rx="1"/>`).join('')
    if (kind === '1u') g += `<path ${paint('l')} d="${range(8).map((i) => `M${200 + i * 4} ${y + 5} V${y + 11}`).join(' ')}"/>`
    if (kind === 'blank') g += `<path ${paint('l')} d="M194 ${y + 6} H262 M194 ${y + 10} H262"/>`
    if (kind === 'patch') g += range(8).map((i) => `<rect ${paint('f')} x="${200 + i * 6}" y="${y + 5}" width="4" height="5" rx="0.8"/>`).join('')
    if (kind === 'storage') g += range(8).map((i) => `<rect ${paint('p')} x="${199 + (i % 4) * 11}" y="${y + 5 + Math.floor(i / 4) * 12}" width="9" height="9" rx="1"/>`).join('')
    return g
  }
  // CCTV: a bullet camera on a ceiling bracket, tilted down towards the rack: hood over the top, lens at the front.
  s += `<g data-name="cctv">
    <rect ${paint('b2')} x="426" y="14" width="28" height="6" rx="2"/>
    <path ${paint('p')} d="M440 20 V30 L432 37"/>
    <g transform="rotate(-14 428 46)">
      <path ${paint('b')} d="M366 38 H418 Q430 38 430 50 Q430 62 418 62 H366 Z"/>
      <path ${paint('b2')} d="M354 34 H422 Q426 34 426 38 H354 Z"/>
      <ellipse ${paint('p')} cx="366" cy="50" rx="5.5" ry="12"/>
      <ellipse ${paint('l')} cx="365" cy="50" rx="2.6" ry="5.5"/>
      <path ${paint('l')} d="M380 44 H408 M380 56 H408"/>
      <circle ${paint('rec')} cx="420" cy="45" r="1.8"/>
    </g>
    <circle ${paint('p')} cx="431" cy="40" r="3.4"/>
  </g>`
  // Rack: frame, top cap with vents, rails with holes, eight units, feet.
  s += `<g data-hero data-name="rack">
    <rect ${paint('b')} x="168" y="34" width="120" height="248" rx="4"/>
    <path ${paint('p')} d="M168 48 H288 M168 270 H288"/>
    <path ${paint('l')} d="${range(11).map((i) => `M${198 + i * 6} 38.5 V43.5`).join(' ')}"/>
    <path ${paint('l')} d="M178 48 V270 M278 48 V270"/>
    ${range(27).map((i) => `<rect ${paint('f')} x="172" y="${52 + i * 8}" width="2.2" height="2.2"/><rect ${paint('f')} x="281.8" y="${52 + i * 8}" width="2.2" height="2.2"/>`).join('')}
    ${units.map(unit).join('')}
    <rect ${paint('b2')} x="178" y="282" width="16" height="6" rx="1.5"/>
    <rect ${paint('b2')} x="262" y="282" width="16" height="6" rx="1.5"/>
  </g>`
  // Cables from the patch panel to the switch, plugs at the switch end.
  const patchY = units[5]!.y + 8
  const ports = [335, 350, 365]
  s += `<g data-link data-name="cables"><path ${paint('k k-cable')} d="${ports
    .map((px, i) => `M${268} ${patchY - 4 + i * 4} C${300 + i * 4} ${patchY - 4 + i * 4} ${px} ${patchY - 10} ${px} 213`)
    .join(' ')}"/>${ports.map((px) => `<rect ${paint('f')} x="${px - 3.5}" y="211" width="7" height="7" rx="1"/>`).join('')}</g>`
  // Network switch: rack ears, eight RJ45 ports with link lights.
  s += `<g data-name="switch">
    <rect ${paint('b')} x="324" y="210" width="128" height="28" rx="3"/>
    <rect ${paint('b2')} x="316" y="213" width="8" height="22" rx="1.5"/>
    <rect ${paint('b2')} x="452" y="213" width="8" height="22" rx="1.5"/>
    ${range(8)
      .map((i) => {
        const x = 330 + i * 15
        return `<path ${paint('p')} d="M${x} 222 V231 H${x + 10} V222 H${x + 7} V219 H${x + 3} V222 Z"/>${i < 3 ? `<circle ${paint('led')} cx="${x + 5}" cy="215" r="1.4"/>` : ''}`
      })
      .join('')}
  </g>`
  // Temperature log: a clipboard with a daily table, readings written by hand.
  const rows = range(7).map((i) => 171 + i * 11)
  const reads = [18, 22, 20, 24, 19, 21, 23]
  s += `<g data-name="temperature log">
    <rect ${paint('b')} x="26" y="136" width="86" height="122" rx="5"/>
    <rect ${paint('p')} x="34" y="146" width="70" height="104" rx="1.5"/>
    <rect ${paint('b2')} x="52" y="128" width="34" height="14" rx="4"/>
    <circle ${paint('l')} cx="69" cy="133.5" r="2.2"/>
    <path ${paint('p')} d="M34 160 H104"/>
    <circle ${paint('l')} cx="42" cy="155" r="2.4"/><path ${paint('l')} d="M42 152.6 V147.5"/>
    <path ${paint('l')} d="M50 153.5 H72 M58 160 V250"/>
    <path ${paint('l')} d="${rows.map((y) => `M34 ${y} H104`).join(' ')}"/>
    <path ${paint('l')} d="${rows.map((y, i) => `M38 ${y - 5} H52 M64 ${y - 5} H${64 + reads[i]}`).join(' ')}"/>
  </g>`
  s += label({ lines: ['indicator lights'], at: [191, 66], via: [150, 66], lx: 150, y: 28, x0: 6 }, fs)
  s += label({ lines: ['temperature log,', 'daily'], at: [69, 128], lx: 69, y: 116, x0: 8 }, fs)
  s += label({ lines: ['cables'], at: [306, patchY - 2], lx: 306, y: 176, x0: 302 }, fs)
  s += label({ lines: ['network switch'], at: [440, 238], lx: 440, y: 266, xe: 436 }, fs)
  s += label({ lines: ['labels'], at: [266, units[7]!.y + 7.5], via: [294, units[7]!.y + 7.5], lx: 294, y: 300, x0: 298 }, fs)
  s += label({ lines: ['CCTV'], at: [398, 78], lx: 398, y: 100, x0: 402 }, fs)
  return s
}

// ── 03 IoT pentester: Raspberry Pi 4 and its three wireless targets ─────────────────────────────────────────────
function device(fs: LabelSize) {
  let s = ''
  // Links first, so they start under the objects' edges. Dashed: no cable.
  s += wireless('M172 158 L118 100', 'to WiFi')
  s += wireless('M326 134 L364 88', 'to ESP32')
  s += wireless('M326 192 L362 222', 'to NFC')
  // Test WiFi network: a router with two antennas and its signal.
  const arc = (r: number) => `M${78 - r * 0.7071} ${58 - r * 0.7071} A${r} ${r} 0 0 1 ${78 + r * 0.7071} ${58 - r * 0.7071}`
  s += `<g data-name="router">
    <path ${paint('ant')} d="M44 66 L38 32 M112 66 L118 32"/>
    <rect ${paint('b')} x="34" y="66" width="88" height="26" rx="6"/>
    <rect ${paint('b2')} x="46" y="92" width="64" height="5" rx="2"/>
    ${range(4).map((i) => `<circle ${paint('led')} cx="${46 + i * 8}" cy="79" r="2"/>`).join('')}
    <path ${paint('l')} d="M88 74 V84 M93 74 V84 M98 74 V84 M103 74 V84 M108 74 V84"/>
    <path ${paint('l')} d="${arc(6)} ${arc(11)} ${arc(16)}"/>
    <circle ${paint('f')} cx="78" cy="58" r="1.8"/>
  </g>`
  // ESP32 BLE device: a dev board, module can with its zigzag antenna, pins along both edges.
  s += `<g data-name="esp32">
    <rect ${paint('p')} x="362" y="70" width="8" height="14" rx="1.5"/>
    <rect ${paint('b')} x="368" y="54" width="86" height="46" rx="3"/>
    ${range(15).map((i) => `<rect ${paint('f')} x="${375 + i * 5}" y="57" width="2" height="2"/><rect ${paint('f')} x="${375 + i * 5}" y="95" width="2" height="2"/>`).join('')}
    <rect ${paint('p')} x="384" y="63" width="30" height="28" rx="1.5"/>
    <path ${paint('l')} d="M389 71 H408 M389 77 H404"/>
    <path ${paint('l')} d="M418 66 H446 V70 H420 V74 H446 V78 H420 V82 H446 V86"/>
    <circle ${paint('led')} cx="444" cy="91" r="1.6"/>
  </g>`
  // Raspberry Pi 4: board, holes, GPIO header, chip, memory, USB and Ethernet on the right, power and HDMI below.
  s += `<g data-hero data-name="raspberry pi">
    <rect ${paint('p')} x="188" y="204" width="12" height="9" rx="1.5"/>
    <rect ${paint('p')} x="212" y="204" width="10" height="8" rx="1.5"/>
    <rect ${paint('p')} x="228" y="204" width="10" height="8" rx="1.5"/>
    <rect ${paint('p')} x="250" y="204" width="9" height="9" rx="4.5"/>
    <rect ${paint('b')} x="176" y="116" width="136" height="94" rx="6"/>
    ${[[182, 122], [274, 122], [182, 204], [274, 204]].map(([x, y]) => `<circle ${paint('l')} cx="${x}" cy="${y}" r="2.6"/>`).join('')}
    <rect ${paint('p')} x="189" y="118.5" width="80" height="9" rx="1"/>
    ${range(20).map((i) => `<rect ${paint('f')} x="${191 + i * 3.9}" y="120" width="1.9" height="1.9"/><rect ${paint('f')} x="${191 + i * 3.9}" y="124" width="1.9" height="1.9"/>`).join('')}
    <rect ${paint('p')} x="198" y="144" width="32" height="32" rx="2"/>
    <rect ${paint('l')} x="205" y="151" width="18" height="18" rx="1"/>
    <rect ${paint('p')} x="238" y="146" width="18" height="28" rx="1.5"/>
    <rect ${paint('b2')} x="290" y="124" width="32" height="24" rx="1.5"/>
    <path ${paint('l')} d="M296 131 H316 M296 141 H316"/>
    <rect ${paint('b2')} x="290" y="152" width="32" height="24" rx="1.5"/>
    <path ${paint('l')} d="M296 159 H316 M296 169 H316"/>
    <rect ${paint('b2')} x="288" y="180" width="34" height="26" rx="1.5"/>
    <path ${paint('l')} d="M296 187 H314 V199 H309 V202 H301 V199 H296 Z"/>
  </g>`
  // NFC card: a card with its chip, the antenna coil and the contactless mark.
  const carc = (r: number) => `M${372 + r * 0.7071} ${268 - r * 0.7071} A${r} ${r} 0 0 1 ${372 + r * 0.7071} ${268 + r * 0.7071}`
  s += `<g data-name="nfc card">
    <rect ${paint('b')} x="356" y="220" width="106" height="66" rx="7"/>
    <rect ${paint('p')} x="366" y="234" width="22" height="17" rx="3"/>
    <path ${paint('l')} d="M366 242.5 H388 M377 234 V251"/>
    <rect ${paint('l')} x="398" y="230" width="54" height="46" rx="6"/>
    <rect ${paint('l')} x="403" y="235" width="44" height="36" rx="4.5"/>
    <rect ${paint('l')} x="408" y="240" width="34" height="26" rx="3"/>
    <path ${paint('l')} d="${carc(4)} ${carc(8)} ${carc(12)}"/>
  </g>`
  s += label({ lines: ['test WiFi network'], at: [54, 66], lx: 54, y: 22, x0: 8 }, fs)
  s += label({ lines: ['ESP32', 'BLE device'], at: [404, 54], lx: 404, y: 42, x0: 372 }, fs)
  s += label({ lines: ['Raspberry', 'Pi 4'], at: [258, 210], lx: 260, y: 264, x0: 264 }, fs)
  s += label({ lines: ['NFC card'], at: [372, 286], lx: 372, y: 312, x0: 376 }, fs)
  return s
}

// ── 04 WordPress maintenance: article → three search fields → search result ─────────────────────────────────────
function article(fs: LabelSize) {
  let s = ''
  s += `<g data-name="article">
    <rect ${paint('b')} x="24" y="56" width="100" height="194" rx="4"/>
    <path ${paint('l')} d="M24 68 H124"/>
    ${range(3).map((i) => `<circle ${paint('f')} cx="${31 + i * 5}" cy="62" r="1.5"/>`).join('')}
    <path ${paint('t')} d="M34 82 H100"/>
    <path ${paint('l')} d="M34 92 H72"/>
    <rect ${paint('p')} x="34" y="100" width="80" height="50" rx="2"/>
    <path ${paint('l')} d="M38 145 L58 121 L72 135 L84 125 L110 147"/>
    <circle ${paint('l')} cx="98" cy="112" r="5"/>
    <path ${paint('l')} d="M34 162 H114 M34 172 H108 M34 182 H114 M34 192 H100 M34 206 H114 M34 216 H110 M34 226 H96 M34 238 H114"/>
  </g>`
  s += arrow(130, 122, 172, 122, { name: 'to fields' })
  // The three search fields in one card: name above each box, a status light in the header.
  s += `<g data-hero data-name="fields">
    <rect ${paint('b')} x="176" y="86" width="130" height="156" rx="6"/>
    <path ${paint('p')} d="M176 104 H306"/>
    <path ${paint('t')} d="M186 95.5 H222"/>
    <circle ${paint('led')} cx="294" cy="95.5" r="3.5"/>
    <rect ${paint('p')} x="186" y="127" width="110" height="18" rx="3"/>
    <path ${paint('l')} d="M193 136 H240"/>
    <rect ${paint('p')} x="186" y="168" width="110" height="18" rx="3"/>
    <path ${paint('l')} d="M193 177 H262"/>
    <rect ${paint('p')} x="186" y="209" width="110" height="26" rx="3"/>
    <path ${paint('l')} d="M193 217 H286 M193 226 H268"/>
  </g>`
  s += label({ lines: ['keyword'], x0: 187, y: 126, onHero: true }, fs)
  s += label({ lines: ['slug'], x0: 187, y: 167, onHero: true }, fs)
  s += label({ lines: ['description'], x0: 187, y: 208, onHero: true }, fs)
  s += arrow(310, 214, 346, 214, { name: 'to preview' })
  // Search result: a search bar, then the result (site, address, title, description).
  s += `<g data-name="search preview">
    <rect ${paint('b')} x="350" y="162" width="118" height="88" rx="6"/>
    <rect ${paint('p')} x="358" y="170" width="102" height="16" rx="8"/>
    <path ${paint('l')} d="M366 178 H410"/>
    <circle ${paint('p')} cx="446" cy="177.5" r="3.6"/><path ${paint('p')} d="M448.6 180.1 L452 183.5"/>
    <circle ${paint('p')} cx="364" cy="200" r="4.5"/>
    <path ${paint('l')} d="M373 198 H404 M373 204 H420"/>
    <path ${paint('t')} d="M358 218 H446"/>
    <path ${paint('l')} d="M358 230 H460 M358 240 H440"/>
  </g>`
  s += label({ lines: ['article'], at: [74, 56], lx: 74, y: 40, x0: 40 }, fs)
  s += label({ lines: ['search preview'], at: [460, 250], lx: 460, y: 280, xe: 456 }, fs)
  return s
}

const DRAW: Record<CaseSlug, (fs: LabelSize) => string> = {
  'site-health-checker': run,
  'server-room-internship': rack,
  'iot-pentester': device,
  'wordpress-maintenance': article,
}

// The inside of one case's 2D drawing, at one label size.
export function drawing2d(slug: CaseSlug, fs: LabelSize): string {
  return DRAW[slug](fs)
}
