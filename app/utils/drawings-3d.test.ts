// Tests for the 3D (isometric) case drawings (drawings-3d.ts). Run with `npm test`. They read the drawings as plain
// text, the way the page receives them, so they need no browser.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { drawing3d } from './drawings-3d.ts'
import { CASE_SLUGS, type CaseSlug } from './case-drawing-kit.ts'

const SIZES = [16, 11] as const

// Where the sketch (sketches/case-drawings-rez.html) put the corner brackets around each main object: x0, y0, x1, y1
// of the bracket path, measured in the browser on 2026-12-16 (the same at both label sizes).
const BRACKETS: Record<CaseSlug, [number, number, number, number]> = {
  'site-health-checker': [177.7, 69, 283.5, 239.4],
  'server-room-internship': [194.7, 14.2, 312.6, 225.5],
  'iot-pentester': [121.1, 102.2, 332.5, 234.6],
  'wordpress-maintenance': [188.1, 77, 295.9, 258],
}

const LABELS: Record<CaseSlug, string[]> = {
  'site-health-checker': ['up to 10 pages', '1 request / s', '8 checks', 'report, by priority'],
  'server-room-internship': ['server rack', 'indicator lights', 'temperature log, daily', 'labels', 'cables', 'network switch', 'CCTV'],
  'iot-pentester': ['test WiFi network', 'ESP32 BLE device', 'Raspberry Pi 4', 'NFC card'],
  'wordpress-maintenance': ['article', 'Yoast fields', 'search preview'],
}

// The numbers in a path's d, as x, y pairs (the bracket path is written with M, V and H only, so it is followed step by
// step: V changes y, H changes x).
function pathBox(d: string): [number, number, number, number] {
  const xs: number[] = []
  const ys: number[] = []
  let x = 0
  let y = 0
  for (const [, cmd, rest] of d.matchAll(/([MVH])\s*([^MVH]*)/g)) {
    const n = rest!.trim().split(/[\s,]+/).map(Number)
    if (cmd === 'M') [x, y] = n as [number, number]
    if (cmd === 'V') y = n[0]!
    if (cmd === 'H') x = n[0]!
    xs.push(x)
    ys.push(y)
  }
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
}

test('brackets frame each main object where the sketch did', () => {
  for (const slug of CASE_SLUGS) {
    for (const fs of SIZES) {
      const d = drawing3d(slug, fs, 'hx').match(/<path data-brackets[^>]* d="([^"]+)"/)?.[1]
      assert.ok(d, `${slug} ${fs}: no bracket path`)
      pathBox(d).forEach((v, i) => assert.ok(Math.abs(v - BRACKETS[slug][i]!) <= 0.15, `${slug} ${fs}: ${v} vs ${BRACKETS[slug][i]}`))
    }
  }
})

test('every line and face carries its colour as an attribute', () => {
  for (const slug of CASE_SLUGS) {
    for (const fs of SIZES) {
      const svg = drawing3d(slug, fs, 'hx')
      for (const el of svg.match(/<(path|rect|circle|ellipse)\b[^>]*>/g) ?? []) {
        if (el.startsWith('<rect width="4.2"') || el.startsWith('<path d="M1 0 V10"')) continue // the hatch pattern's own tile
        assert.ok(/ (stroke|fill)="/.test(el), `${slug} ${fs}: no colour on ${el}`)
      }
      for (const [, cls] of svg.matchAll(/ class="([^"]*)"/g)) assert.equal(cls, 'font-mono', `${slug} ${fs}`)
    }
  }
})

test('labels are marked, and names printed on the card are not', () => {
  for (const slug of CASE_SLUGS) {
    const svg = drawing3d(slug, 16, 'hx')
    const names = [...svg.matchAll(/<g data-label[^>]* data-name="([^"]+)"/g)].map((m) => m[1])
    assert.deepEqual(names, LABELS[slug], slug)
  }
  const hero = drawing3d('wordpress-maintenance', 16, 'hx').match(/<g data-hero[\s\S]*?<path data-brackets/)?.[0] ?? ''
  for (const name of ['keyword', 'slug', 'description']) assert.ok(hero.includes(`>${name}<`), name)
})

test('the hatch pattern takes the given id', () => {
  const svg = drawing3d('server-room-internship', 16, 'hx-test')
  assert.ok(svg.includes('id="hx-test"'))
  assert.ok(svg.includes('url(#hx-test)'))
})
