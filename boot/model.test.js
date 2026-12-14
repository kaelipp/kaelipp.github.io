// Tests for the boot card's logic (model.js). Run with `npm test` (Node's own test runner, nothing to install).
// Every number here comes from the boot screen design: the shortest boot (1.5 s), the cap (8 s), the timeline of the
// test card, and the page serials.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  hasBootCookie, shouldBoot, pageInfo, slotAt, fileShowAt, checkState, progress, exitAt, flick, partOn, barcode,
  fmtCount, fmtPct, fmtKb,
} from './model.js'

const CODES = { 'site-health-checker': '01', 'server-room-internship': '02', 'iot-pentester': '03', 'wordpress-maintenance': '04' }

// The parts of a check's state these tests compare, with the kilobytes rounded to one decimal.
const pick = (s) => ({ shown: s.shown, total: s.total, kb: Math.round(s.kb * 10) / 10, done: s.done, settledAt: s.settledAt })

test('hasBootCookie reads only the booted=1 cookie', () => {
  assert.equal(hasBootCookie(''), false)
  assert.equal(hasBootCookie('booted=1'), true)
  assert.equal(hasBootCookie('a=2; booted=1'), true)
  assert.equal(hasBootCookie('booted=1; a=2'), true)
  assert.equal(hasBootCookie('xbooted=1'), false)
  assert.equal(hasBootCookie('booted=0'), false)
})

test('shouldBoot needs every condition', () => {
  const ok = { hadCookie: false, cookieStored: true, motionOff: false, reducedMotion: false, hidden: false }
  assert.equal(shouldBoot(ok), true)
  for (const k of ['hadCookie', 'motionOff', 'reducedMotion', 'hidden']) assert.equal(shouldBoot({ ...ok, [k]: true }), false)
  assert.equal(shouldBoot({ ...ok, cookieStored: false }), false)
})

test('pageInfo names each page', () => {
  const home = { serial: '00.26120-01000', node: 'node portfolio_01' }
  const about = { serial: '00.26120-02000', node: 'node about_02' }
  const none = { serial: '00.26120-00000', node: 'node page_00' }
  assert.deepEqual(pageInfo('/', '/', CODES), home)
  assert.deepEqual(pageInfo('/about/', '/', CODES), about)
  assert.deepEqual(pageInfo('/about', '/', CODES), about)
  assert.deepEqual(pageInfo('/projects/iot-pentester/', '/', CODES), { serial: '00.26120-03300', node: 'node case_03' })
  assert.deepEqual(pageInfo('/projects/wordpress-maintenance', '/', CODES), { serial: '00.26120-03400', node: 'node case_04' })
  assert.deepEqual(pageInfo('/niima/', '/niima/', CODES), home)
  assert.deepEqual(pageInfo('/niima', '/niima/', CODES), home)
  assert.deepEqual(pageInfo('/niima/about/', '/niima/', CODES), about)
  assert.deepEqual(pageInfo('/nope/', '/', CODES), none)
  assert.deepEqual(pageInfo('/projects/unknown/', '/', CODES), none)
})

test('slots spread the eight checks over the shortest boot', () => {
  assert.equal(slotAt(0), 300)
  assert.equal(slotAt(7), 1120)
  assert.equal(slotAt(7, 2000), 1620)
})

test('a file shows at the later of its arrival and its paced time', () => {
  assert.equal(fileShowAt(50, 500, 0, 2), 430)
  assert.equal(fileShowAt(50, 500, 1, 2), 500)
  assert.equal(fileShowAt(900, 500, 0, 2), 900)
})

test('checkState counts, eases kilobytes in over 140 ms, and settles', () => {
  const files = [{ at: 80, kb: 20 }, { at: 50, kb: 10 }] // unsorted on purpose
  assert.deepEqual(pick(checkState(files, 500, 400)), { shown: 0, total: 2, kb: 0, done: false, settledAt: 500 })
  assert.equal(checkState(files, 500, 430).shown, 1)
  const s = checkState(files, 500, 570)
  assert.deepEqual(pick(s), { shown: 2, total: 2, kb: 20, done: true, settledAt: 500 })
  assert.equal(s.ramp, 1.5)
  assert.equal(checkState(files, 500, 640).kb, 30)
  assert.equal(checkState([{ at: Infinity, kb: 0 }], 500, 5000).settledAt, Infinity)
})

test('checkState: failed file, empty known check, unknown check', () => {
  const f = checkState([{ at: 300, kb: 0, failed: true }], 500, 520)
  assert.equal(f.failed, true)
  assert.equal(f.done, false)
  assert.equal(f.settledAt, 500)
  assert.equal(checkState([], 500, 499).done, false)
  assert.equal(checkState([], 500, 500).done, true)
  assert.equal(checkState([], 500, 500).settledAt, 500)
  assert.equal(checkState([], 500, 2000, false).settledAt, Infinity)
  assert.equal(checkState([], 500, 2000, false).done, false)
})

test('progress counts files and never goes backwards', () => {
  const a = checkState([{ at: 0, kb: 1 }, { at: 0, kb: 1 }], 300, 1000) // ramp 2 of 2
  const b = checkState([{ at: Infinity, kb: 0 }, { at: Infinity, kb: 0 }], 300, 1000) // ramp 0 of 2
  assert.equal(progress([a, b], 0), 0.5)
  assert.equal(progress([a, b], 0.8), 0.8)
  assert.equal(progress([], 0), 0)
})

test('exitAt: shortest boot, waits for ready and the last tick, cap', () => {
  assert.equal(exitAt({ readyAt: 300, lastTickAt: 1120 }), 1500)
  assert.equal(exitAt({ readyAt: 2600, lastTickAt: 1120 }), 2600)
  assert.equal(exitAt({ readyAt: 300, lastTickAt: 3000 }), 3200)
  assert.equal(exitAt({ readyAt: Infinity, lastTickAt: 1120 }), 8000)
  assert.equal(exitAt({ readyAt: 300, lastTickAt: Infinity }), 8000)
})

test('flick switches on in hard steps', () => {
  const at = 100
  const d = 200
  assert.deepEqual([99, 100, 140, 180, 220, 240, 280, 300].map((t) => flick(t, at, d)),
    [false, false, true, false, true, false, true, true])
})

test('partOn follows the design timeline', () => {
  const X = 1500
  assert.deepEqual([1499, 1500, 1525, 1540].map((t) => partOn('bar', 6, t, X)), [true, false, true, false])
  assert.deepEqual([1769, 1770, 1792, 1810].map((t) => partOn('bar', 0, t, X)), [true, false, true, false])
  assert.equal(partOn('bar', 3, 100, X), false) // bar 3 starts its flicker at 135
  assert.deepEqual([239, 240, 1659, 1660].map((t) => partOn('row', 0, t, X)), [false, true, true, false])
  assert.equal(partOn('row', 7, 449, X), false)
  assert.equal(partOn('row', 7, 450, X), true)
  assert.deepEqual([1739, 1740].map((t) => partOn('marks', 0, t, X)), [true, false])
  assert.deepEqual([0, 1859, 1860].map((t) => partOn('brackets', 0, t, X)), [true, true, false])
})

test('barcode is drawn from the serial digits', () => {
  const bars = barcode('00.26120-01000')
  assert.deepEqual(bars.slice(0, 4), [[96, 2], [100, 2], [107, 6], [115, 2]])
  assert.ok(bars.every(([x]) => x >= 96 && x < 700))
})

test('number formats', () => {
  assert.equal(fmtCount(1500), '1.50')
  assert.equal(fmtCount(8000), '8.00')
  assert.equal(fmtPct(0.999), '099 %')
  assert.equal(fmtPct(1), '100 %')
  assert.equal(fmtKb(17.5), '17.5 kb')
  assert.equal(fmtKb(0), '0.0 kb')
})

test('a check with a file of unknown size shows no size', () => {
  const s = checkState([{ at: 0, kb: 2 }, { at: 0, kb: null }], 300, 2000)
  assert.equal(s.shown, 2)
  assert.equal(s.kb, null)
})
