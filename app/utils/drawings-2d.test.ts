// Tests for the 2D (flat) case drawings (drawings-2d.ts). Run with `npm test`. Like drawings-3d.test.ts, they read
// the drawings as plain text.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { drawing2d } from './drawings-2d.ts'
import { CASE_SLUGS, type CaseSlug } from './case-drawing-kit.ts'

const LABELS: Record<CaseSlug, string[]> = {
  'site-health-checker': ['up to 10 pages', '8 checks', '1 request / s', 'report, by priority'],
  'server-room-internship': ['indicator lights', 'temperature log, daily', 'cables', 'network switch', 'labels', 'CCTV'],
  'iot-pentester': ['test WiFi network', 'ESP32 BLE device', 'Raspberry Pi 4', 'NFC card'],
  'wordpress-maintenance': ['keyword', 'slug', 'description', 'article', 'search preview'],
}

test('every line and face carries its colour as an attribute', () => {
  for (const slug of CASE_SLUGS) {
    for (const fs of [16, 11] as const) {
      const svg = drawing2d(slug, fs)
      for (const el of svg.match(/<(path|rect|circle|ellipse)\b[^>]*>/g) ?? []) assert.ok(/ (stroke|fill)="/.test(el), `${slug} ${fs}: no colour on ${el}`)
      for (const [, cls] of svg.matchAll(/ class="([^"]*)"/g)) assert.equal(cls, 'font-mono', `${slug} ${fs}`)
    }
  }
})

test('labels are marked; the field names sit on the card with no leader', () => {
  for (const slug of CASE_SLUGS) {
    const names = [...drawing2d(slug, 16).matchAll(/<g data-label[^>]* data-name="([^"]+)"/g)].map((m) => m[1])
    assert.deepEqual(names, LABELS[slug], slug)
  }
  const svg = drawing2d('wordpress-maintenance', 16)
  for (const name of ['keyword', 'slug', 'description']) {
    const g = svg.match(new RegExp(`<g data-label data-on-hero data-name="${name}">(.*?)</g>`))?.[1]
    assert.ok(g, name)
    assert.ok(!g.includes('<path'), `${name} has a leader`)
  }
})
