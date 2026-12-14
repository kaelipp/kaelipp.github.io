// Draws the test card (option C of the boot screen sketch, sketches/boot-screen.html) and updates it each frame.
// Everything is placed in the pixels of a 1440 x 900 stage, as in the sketch; card.js scales the stage to the window.
// Positions and sizes live in card.css; this file builds the parts and switches them on and off by time (model.js).
import { PALETTE, CHECKS, partOn, barcode, fmtCount, fmtPct, fmtKb } from './model.js'

// Adds an element: tag, class names, optional text.
function add(parent, tag, cls, text) {
  const n = document.createElement(tag)
  n.className = cls
  if (text !== undefined) n.textContent = text
  parent.appendChild(n)
  return n
}
const vis = (n, on) => {
  n.style.visibility = on ? 'visible' : 'hidden'
}

// Builds every part of the card inside `root` (the #boot element). `info` is the page's serial and node line.
// Returns the parts render() changes. Every piece of text has the class `txt`: card.css keeps text hidden until the
// card's fonts have arrived, so it never shows in a stand-in font first.
export function buildCard(root, info) {
  const stage = add(root, 'div', 'stage')
  const brackets = ['tl', 'tr', 'bl', 'br'].map((c) => add(root, 'div', `tick ${c}`))

  // Colour bars: the seven palette colours across 1248 px, each with its name and hex value under it.
  const W = 1248 / PALETTE.length
  const bars = PALETTE.map(([name, hex], i) => {
    const bar = add(stage, 'div', 'bar')
    const lab = add(stage, 'div', 'hex txt', `${name} ${hex}`)
    // --i (the bar's number) is for the phone layout in card.css.
    bar.style.cssText = `left:${96 + i * W}px;width:${W + 0.5}px;background:${hex};--i:${i}`
    lab.style.left = `${96 + i * W}px`
    return [bar, lab]
  })

  // Checklist: a header, then one row per check (box, label, count, kilobytes).
  const head = add(stage, 'div', 'tabhead txt')
  head.innerHTML = '<span>check</span><span>count</span><span>size</span>'
  const rows = CHECKS.map((c, i) => {
    const row = add(stage, 'div', 'row')
    row.style.cssText = `top:${466 + i * 30}px;--i:${i}`
    const box = add(row, 'span', 'box')
    add(row, 'span', 'lab txt', c.label || info.node)
    return { row, box, cnt: add(row, 'span', 'cnt txt'), kb: add(row, 'span', 'kb txt') }
  })

  // Registration mark (a circle with a cross, two opposite quarters filled, an orange centre) and the barcode drawn
  // from the page's serial, both as one drawing (SVG) in stage pixels.
  const code = barcode(info.serial).map(([x, w]) => `<rect x="${x}" y="812" width="${w}" height="40"/>`).join('')
  stage.insertAdjacentHTML(
    'beforeend',
    '<svg class="art" width="1440" height="900" viewBox="0 0 1440 900" fill="none" stroke="#10243D">' +
      '<g class="reg"><circle cx="220" cy="580" r="74" stroke-width="2"/>' +
      '<path d="M110 580H330M220 470V690" stroke-width="1.5"/>' +
      '<path d="M220 580V548A32 32 0 0 1 252 580ZM220 580V612A32 32 0 0 1 188 580Z" fill="#10243D" stroke="none"/>' +
      '<circle cx="220" cy="580" r="32" stroke-width="1.5"/><circle cx="220" cy="580" r="5" fill="#FF7A2F" stroke="none"/></g>' +
      `<g class="code" fill="#10243D" stroke="none">${code}</g></svg>`,
  )
  const art = stage.lastElementChild
  const marks = [art.querySelector('.reg'), add(stage, 'div', 'reglab txt', 'reg 01'), art.querySelector('.code'), add(stage, 'div', 'hatch')]
  const foot = add(stage, 'div', 'foot txt')
  foot.innerHTML = `sys.profile / rev 2026.12<br>test card / ${info.serial}`
  marks.push(foot)

  // Counter, its label, the ld bar and its percentage.
  const count = add(stage, 'div', 'count txt')
  const num = add(count, 'span', '')
  add(count, 'small', '', 's')
  const track = add(stage, 'div', 'track')
  const fill = add(track, 'div', 'fill')
  const pct = add(stage, 'div', 'pct txt')
  const headParts = [head, count, add(stage, 'div', 'countlab txt', 't+ since the first paint / any key to skip'), add(stage, 'div', 'ldl txt', 'ld'), track, pct]

  return { root, stage, brackets, bars, rows, marks, headParts, num, fill, pct }
}

// Updates the card for time T. view: exitStart (Infinity before the exit), states (one checkState per check,
// model.js), p (the ld bar's fill, 0 to 1), textOn (the card's fonts have settled, so its text may show).
export function render(r, T, { exitStart, states, p, textOn }) {
  r.root.classList.toggle('text-on', textOn)
  r.bars.forEach(([bar, lab], i) => {
    const on = partOn('bar', i, T, exitStart)
    vis(bar, on)
    vis(lab, on)
  })
  for (const n of r.brackets) vis(n, partOn('brackets', 0, T, exitStart))
  for (const n of r.headParts) vis(n, partOn('head', 0, T, exitStart))
  for (const n of r.marks) vis(n, partOn('marks', 0, T, exitStart))
  r.rows.forEach((row, i) => {
    const s = states[i]
    const c = CHECKS[i]
    vis(row.row, partOn('row', i, T, exitStart))
    // Invented checks show their line once their turn comes; file checks show "arrived/expected" and the kilobytes.
    if (c.text) row.cnt.textContent = s.done ? c.text : '..'
    else row.cnt.textContent = s.failed ? 'err' : s.total ? `${s.shown}/${s.total}` : '..'
    row.cnt.classList.toggle('err', s.failed)
    row.kb.textContent = !c.text && s.shown && s.kb !== null ? fmtKb(s.kb) : ''
    row.box.classList.toggle('on', s.done)
  })
  r.fill.style.transform = `scaleX(${p})`
  r.pct.textContent = fmtPct(p)
  r.num.textContent = fmtCount(Math.max(0, Math.min(T, exitStart)))
}
