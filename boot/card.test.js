// Tests for the card's life from start to hand-off. They run the real bundled script (the one written into every
// page) against a stand-in page and a stand-in clock, so a few seconds of card time take a few milliseconds.
// `done` is the promise the site waits on before it starts the page: every test checks when it is fulfilled.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bootHead } from './inline.js'

const { bodyScript } = bootHead({ base: '/', codes: {} })

// A stand-in for the few things the card does with page elements.
class El {
  constructor() {
    this.children = []
    this.parent = null
    this.dataset = {}
    this.style = { setProperty() {} }
    const classes = (this.classes = new Set())
    this.classList = {
      add: (...names) => names.forEach((n) => classes.add(n)),
      toggle: (n, on) => (on ? classes.add(n) : classes.delete(n)),
    }
  }
  appendChild(c) {
    c.parent = this
    this.children.push(c)
    return c
  }
  prepend(c) {
    c.parent = this
    this.children.unshift(c)
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((x) => x !== this)
    this.parent = null
  }
  setAttribute() {}
  insertAdjacentHTML() {
    this.appendChild(new El())
  }
  get lastElementChild() {
    return this.children[this.children.length - 1]
  }
  querySelector() {
    return new El()
  }
  set innerHTML(v) {}
}

// Runs the card on a stand-in page, 16 ms per frame, the site's script starting at `readyAt` ms.
// Options:
//   fonts    'ok' (the card's fonts arrive at once), 'blocked' (loading them fails), 'unknown' (the page names no such
//            fonts), 'absent' (a browser without document.fonts), or a number: the fonts arrive at that card time
//   records  the browser's timing records, as a function of (type, clock); it may throw
//   frames   false: the browser draws no frames, as in a tab put in the background
async function boot({ fonts = 'ok', readyAt = 100, records, frames = true } = {}) {
  let clock = 0
  const rafs = []
  const timers = []
  const unhandled = []
  const waitingFonts = []
  const load = {
    ok: () => Promise.resolve([{}]),
    blocked: () => Promise.reject(new Error('blocked')),
    unknown: () => Promise.resolve([]),
  }[fonts] || (() => new Promise((res) => waitingFonts.push(res)))
  const onUnhandled = (e) => unhandled.push(e)
  process.on('unhandledRejection', onUnhandled)

  const html = { dataset: { boot: 'on' } }
  const body = new El()
  const document = {
    documentElement: html,
    body,
    createElement: () => new El(),
    querySelector: () => ({ sheet: {}, addEventListener() {} }),
    querySelectorAll: () => [],
    fonts: fonts === 'absent' ? undefined : { load, ready: Promise.resolve(), [Symbol.iterator]: function* () {} },
  }
  const page = [{ responseEnd: 5, decodedBodySize: 20000 }]
  const performance = {
    now: () => clock,
    getEntriesByType: (type) => (records ? records(type, clock) : type === 'navigation' ? page : []),
  }
  const window = {}
  const env = {
    document,
    performance,
    window,
    location: { pathname: '/' },
    requestAnimationFrame: (f) => rafs.push(f),
    setTimeout: (f, ms) => timers.push({ f, at: clock + ms }),
    addEventListener() {},
    removeEventListener() {},
    innerWidth: 1440,
    innerHeight: 900,
  }
  // A browser reports an error thrown in a script or a callback and carries on; so does this.
  const run = (f) => {
    try {
      f()
    } catch {}
  }
  run(() => new Function(...Object.keys(env), bodyScript)(...Object.values(env)))

  let doneAt = null
  let textAt = null
  let readyCalled = false
  window.__boot?.done.then(() => (doneAt = clock))
  while (clock < 10000 && doneAt === null) {
    clock += 16
    if (typeof fonts === 'number' && clock >= fonts) for (const res of waitingFonts.splice(0)) res([{}])
    if (clock >= readyAt && !readyCalled && window.__boot) {
      readyCalled = true
      run(() => window.__boot.ready())
    }
    if (frames) for (const f of rafs.splice(0)) run(() => f(clock))
    for (const t of timers.filter((t) => t.at <= clock)) {
      timers.splice(timers.indexOf(t), 1)
      run(t.f)
    }
    if (textAt === null && body.children[0]?.classes.has('text-on')) textAt = clock
    for (let i = 0; i < 10; i++) await Promise.resolve()
  }
  await new Promise((r) => setImmediate(r)) // lets a rejected promise nobody handled be reported
  process.off('unhandledRejection', onUnhandled)
  return { doneAt, textAt, boot: html.dataset.boot, cardLeft: body.children.length === 0, unhandled }
}

test('on a normal load the page is released after the shortest boot and the exit', async () => {
  const r = await boot()
  assert.ok(r.doneAt >= 1890 && r.doneAt <= 1930, `released at ${r.doneAt} ms`)
  assert.equal(r.boot, undefined)
  assert.equal(r.cardLeft, true)
})

test("the card ends at the cap when the site's script never starts", async () => {
  const r = await boot({ readyAt: Infinity })
  assert.ok(r.doneAt >= 8000 && r.doneAt <= 8420, `released at ${r.doneAt} ms`)
  assert.equal(r.cardLeft, true)
})

test('the safety timer ends the card when the browser draws no frames', async () => {
  const r = await boot({ frames: false })
  assert.ok(r.doneAt >= 8390 && r.doneAt <= 8420, `released at ${r.doneAt} ms`)
  assert.equal(r.boot, undefined)
})

test('an error while the card starts releases the page at once', async () => {
  const r = await boot({ fonts: 'absent' }) // a browser without document.fonts
  assert.ok(r.doneAt !== null && r.doneAt <= 100, `released at ${r.doneAt} ms`)
  assert.equal(r.boot, undefined)
  assert.equal(r.cardLeft, true)
})

test('an error in a later frame releases the page at once', async () => {
  const records = (type, clock) => {
    if (clock > 500) throw new Error('timing records unavailable')
    return type === 'navigation' ? [{ responseEnd: 5, decodedBodySize: 20000 }] : []
  }
  const r = await boot({ records })
  assert.ok(r.doneAt !== null && r.doneAt <= 540, `released at ${r.doneAt} ms`)
  assert.equal(r.boot, undefined)
})

test('blocked web fonts do not hold the card to the cap, and its text shows', async () => {
  const r = await boot({ fonts: 'blocked' })
  assert.ok(r.doneAt >= 1890 && r.doneAt <= 1930, `released at ${r.doneAt} ms`)
  assert.ok(r.textAt !== null && r.textAt <= 100, `text shown at ${r.textAt} ms`)
  assert.equal(r.unhandled.length, 0)
})

test('fonts that are not found do not hold the card to the cap', async () => {
  const r = await boot({ fonts: 'unknown' })
  assert.ok(r.doneAt >= 1890 && r.doneAt <= 1930, `released at ${r.doneAt} ms`)
})

test("the card's text and its exit wait for fonts that arrive late", async () => {
  const r = await boot({ fonts: 3000 })
  assert.ok(r.textAt >= 3000 && r.textAt <= 3040, `text shown at ${r.textAt} ms`)
  assert.ok(r.doneAt >= 3390 && r.doneAt <= 3440, `released at ${r.doneAt} ms`)
})

test('the phone layout measures heights from the card itself, not from the window', () => {
  const css = readFileSync(new URL('./card.css', import.meta.url), 'utf8')
  const phone = css.slice(css.indexOf('@media (max-width: 767.98px)'), css.indexOf('@media print'))
  assert.ok(phone.includes('--bh'), 'phone rules found')
  assert.doesNotMatch(phone, /\d[sld]?vh\b/)
})
