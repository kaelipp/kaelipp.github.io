// The boot card's logic: every number and on/off decision the card makes, as plain functions with no page access, so
// they can be tested in Node (model.test.js). head.js and card.js use them in the browser; nuxt.config.ts bundles all
// of it into the page (inline.js).
//
// Times are in milliseconds and count from T = 0, the moment the card first appears (the page's first paint).

// Shortest boot, longest boot (the cap) and the length of the exit, from the boot screen design.
export const MIN_MS = 1500
export const CAP_MS = 8000
export const EXIT_MS = 400

// The seven colour bars, left to right: the site's palette.
export const PALETTE = [
  ['chip', '#B9DDF4'], ['sky', '#66B1E0'], ['mint', '#6FF0C8'], ['accent', '#FF7A2F'],
  ['alert', '#F0285F'], ['ink', '#10243D'], ['night', '#14233A'],
]

// The eight checks, top to bottom. The first five count real files; the last three are invented lines in the site's
// voice and show `text` once their turn comes. The node check's label depends on the page (pageInfo).
export const CHECKS = [
  { key: 'html', label: 'html' },
  { key: 'style', label: 'styles' },
  { key: 'script', label: 'scripts' },
  { key: 'font', label: 'fonts' },
  { key: 'data', label: 'page data' },
  { key: 'grid', label: 'grid 8 x 12', text: '96 cells' },
  { key: 'node', label: '', text: 'found' },
  { key: 'motion', label: 'motion', text: 'on' },
]

const clamp01 = (x) => Math.max(0, Math.min(1, x))

// True when the cookie text holds exactly `booted=1` (not `xbooted=1`, not `booted=0`).
export function hasBootCookie(cookie) {
  return cookie.split(';').some((c) => c.trim() === 'booted=1')
}

// The card shows only on the session's first load (no cookie yet), when the cookie could be stored (otherwise it would
// show on every load), with motion allowed, and in a tab the visitor is looking at.
export function shouldBoot({ hadCookie, cookieStored, motionOff, reducedMotion, hidden }) {
  return !hadCookie && cookieStored && !motionOff && !reducedMotion && !hidden
}

// The page's serial (format of app/utils/serial.ts, tag 00) and node line, from its address. `base` is the site's base
// path ("/" or "/<repository>/" on GitHub Pages); `codes` maps each case page's slug to its project code ("01"...).
// A page the site does not know gets section 00.
export function pageInfo(pathname, base, codes) {
  const none = { serial: '00.26120-00000', node: 'node page_00' }
  const root = base.endsWith('/') ? base : `${base}/`
  const path = `${pathname}/` === root ? root : pathname // "/niima" is the same page as "/niima/"
  if (!path.startsWith(root)) return none
  const rest = path.slice(root.length).replace(/\/+$/, '')
  if (rest === '') return { serial: '00.26120-01000', node: 'node portfolio_01' }
  if (rest === 'about') return { serial: '00.26120-02000', node: 'node about_02' }
  const m = rest.match(/^projects\/([^/]+)$/)
  const code = m && codes[m[1]]
  if (code) return { serial: `00.26120-03${Number(code)}00`, node: `node case_${code}` }
  return none
}

// Paced time of check i (0 to 7): spread from 300 ms to 380 ms before the shortest boot ends, so on a fast connection
// the ticks can be read one by one.
export function slotAt(i, minMs = MIN_MS) {
  return 300 + (i * (minMs - 680)) / 7
}

// When file j of a check's k files counts: the later of its real arrival and its paced time. The files of one check
// count up over the 140 ms before the check's slot.
export function fileShowAt(arrivedT, slot, j, k) {
  return Math.max(arrivedT, slot - 140 + (140 * (j + 1)) / k)
}

// One check at time T. `files` are its expected files: `at` is the arrival time (Infinity until it arrives), `kb` its
// unpacked size, `failed` true if it could not be loaded. `known` is false while the list of files is not yet known
// (the fonts, before the stylesheet has loaded).
//   shown      files counted so far
//   kb         kilobytes counted so far; each file's kilobytes ease in over 140 ms after it counts; null if a counted
//              file's size is not known (gather.js), so the card shows no size rather than a wrong one
//   ramp       the same easing, counted in files (for the ld bar)
//   done       every file counted and none failed (a check with no files: its slot has come)
//   failed     a counted file failed
//   settledAt  when the check has nothing more to wait for (Infinity while a file has not arrived)
export function checkState(files, slot, T, known = true) {
  const sorted = [...files].sort((a, b) => (a.at === b.at ? 0 : a.at < b.at ? -1 : 1))
  const k = sorted.length
  let shown = 0
  let kb = 0
  let ramp = 0
  let failed = false
  let sizeKnown = true
  let settledAt = known ? (k ? 0 : slot) : Infinity
  sorted.forEach((f, j) => {
    const show = fileShowAt(f.at, slot, j, k)
    if (known) settledAt = Math.max(settledAt, show)
    if (show > T) return
    shown++
    const r = clamp01((T - show) / 140)
    if (f.kb === null) sizeKnown = false
    else kb += f.kb * r
    ramp += r
    if (f.failed) failed = true
  })
  const done = !known ? false : k ? shown === k && !failed : T >= slot
  return { shown, total: k, kb: sizeKnown ? kb : null, ramp, done, failed, settledAt }
}

// The ld bar's fill (0 to 1): files counted out of files expected. It never goes back (`prev`), because the list of
// expected files can grow part-way (the fonts are found once the stylesheet has loaded).
export function progress(states, prev) {
  const total = states.reduce((s, c) => s + c.total, 0)
  const ramp = states.reduce((s, c) => s + c.ramp, 0)
  return total ? Math.max(prev, ramp / total) : prev
}

// When the exit starts: the latest of the shortest boot, the page being ready, and 200 ms after the last check
// settled; never later than the cap.
export function exitAt({ readyAt, lastTickAt, minMs = MIN_MS }) {
  return Math.round(Math.min(CAP_MS, Math.max(minMs, readyAt, lastTickAt + 200)))
}

// Switches on like a sign tube catching: on, off, on, off, on, in hard cuts (the site's "neon" timing, no glow).
export function flick(T, at, dur = 220) {
  if (T < at) return false
  const p = (T - at) / dur
  return (p >= 0.15 && p < 0.3) || (p >= 0.55 && p < 0.65) || p >= 0.8
}

// Whether a part of the card is visible at T, following the design's timeline. `exitStart` is when the exit starts
// (Infinity before that is known). `i` is the bar or row number.
//   bar       flickers on 45 ms after the one before; in the exit, off right to left 45 ms apart, blinking once
//   head      table header, counter, ld bar: flicker on at 200, off 160 ms into the exit
//   row       check rows: on at 240, 30 ms apart, off 160 ms into the exit
//   marks     registration mark, barcode, hatch, footer: flicker on at 320, off 240 ms into the exit
//   brackets  on from the start, off 360 ms into the exit
export function partOn(part, i, T, exitStart) {
  if (part === 'bar') {
    const off = exitStart + (PALETTE.length - 1 - i) * 45
    const live = T < off || (T >= off + 22 && T < off + 40)
    return flick(T, i * 45, 200) && live
  }
  if (part === 'head') return flick(T, 200, 160) && T < exitStart + 160
  if (part === 'row') return T >= 240 + 30 * i && T < exitStart + 160
  if (part === 'marks') return flick(T, 320, 200) && T < exitStart + 240
  return T < exitStart + 360
}

// Barcode from the serial's digits: each digit sets one bar's width (2, 4 or 6 px) and the gap after it.
// Returns [x, width] pairs from fromX until toX.
export function barcode(serial, fromX = 96, toX = 700) {
  const digits = serial.replace(/\D/g, '').split('').map(Number)
  const bars = []
  let x = fromX
  for (let k = 0; x < toX; k++) {
    const d = digits[k % digits.length]
    const w = 2 + (d % 3) * 2
    bars.push([x, w])
    x += w + 2 + ((d + k) % 2) * 3
  }
  return bars
}

// "1.50": seconds with two decimals, for the counter.
export const fmtCount = (ms) => (ms / 1000).toFixed(2)
// "099 %": whole percent, three digits (the small 1e-9 keeps 0.29 from showing as 028).
export const fmtPct = (p) => `${String(Math.floor(p * 100 + 1e-9)).padStart(3, '0')} %`
// "17.5 kb"
export const fmtKb = (kb) => `${kb.toFixed(1)} kb`
