// Tests for what nuxt.config.ts writes into every page (inline.js): three small strings, the head script's decision,
// and the session cookie it writes. The head script is run here against stand-ins for the page's document, its stored
// settings (localStorage) and the device's motion setting (matchMedia).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bootHead } from './inline.js'

const codes = { 'iot-pentester': '03' }
const out = bootHead({ base: '/', codes })

test('three non-empty strings that parse as scripts', () => {
  for (const k of ['headScript', 'bodyScript', 'style']) assert.ok(out[k].length > 0, k)
  new Function(out.headScript)
  new Function(out.bodyScript)
})

test('stays within 12 KB', () => {
  assert.ok(out.headScript.length + out.bodyScript.length + out.style.length <= 12288)
})

test('the project codes are written into the body script', () => {
  assert.ok(out.bodyScript.includes('iot-pentester'))
})

// Runs the head script with stand-ins. The cookie stand-in keeps "name=value" pairs like a browser does and remembers
// the last full text written; with blockCookies it ignores writes, like a browser that refuses cookies. The stored
// settings stand-in answers by key (motion, view); with blockStorage it throws, like a browser that blocks storage.
function runHead(script, { cookie = '', motion = null, view = null, reduced = false, hidden = false, blockCookies = false, blockStorage = false }) {
  let jar = cookie
  let written = ''
  const document = {
    get cookie() { return jar },
    set cookie(v) {
      written = v
      if (!blockCookies) jar = jar ? `${jar}; ${v.split(';')[0]}` : v.split(';')[0]
    },
    documentElement: { dataset: {} },
    visibilityState: hidden ? 'hidden' : 'visible',
  }
  new Function('document', 'localStorage', 'matchMedia', script)(
    document,
    {
      getItem: (key) => {
        if (blockStorage) throw new Error('storage blocked')
        return { motion, view }[key] ?? null
      },
    },
    () => ({ matches: reduced }))
  return { dataset: document.documentElement.dataset, written }
}

test('first load: card on, session cookie written', () => {
  const r = runHead(out.headScript, {})
  assert.equal(r.dataset.boot, 'on')
  assert.equal(r.written, 'booted=1; path=/; SameSite=Lax')
})

test('no card when booted, motion off, reduced motion, hidden, or cookies blocked', () => {
  assert.equal(runHead(out.headScript, { cookie: 'booted=1' }).dataset.boot, undefined)
  const off = runHead(out.headScript, { motion: 'off' })
  assert.equal(off.dataset.motion, 'off')
  assert.equal(off.dataset.boot, undefined)
  assert.equal(runHead(out.headScript, { reduced: true }).dataset.boot, undefined)
  assert.equal(runHead(out.headScript, { hidden: true }).dataset.boot, undefined)
  assert.equal(runHead(out.headScript, { blockCookies: true }).dataset.boot, undefined)
})

test('cookie path follows the base URL', () => {
  const sub = bootHead({ base: '/niima/', codes })
  assert.equal(runHead(sub.headScript, {}).written, 'booted=1; path=/niima/; SameSite=Lax')
})

test('drawing view: 2D mark only when 2D was chosen', () => {
  assert.equal(runHead(out.headScript, { view: '2d' }).dataset.view, '2d')
  assert.equal(runHead(out.headScript, { view: '3d' }).dataset.view, undefined)
  assert.equal(runHead(out.headScript, {}).dataset.view, undefined)
  assert.equal(runHead(out.headScript, { blockStorage: true }).dataset.view, undefined)
})
