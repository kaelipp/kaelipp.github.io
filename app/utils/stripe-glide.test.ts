// Tests for the stripes' glide between cases (stripe-glide.ts). Run with `npm test`. Plain numbers, no browser.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { glideFrom, stripePlacement } from './stripe-glide.ts'
import { orangeMidOffset } from './case-drawing-kit.ts'

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.01, `${a} is not ${b}`)

test('the orange stripe crosses the drawing\'s middle height 14 units right of its centre', () => {
  near(orangeMidOffset(), 14)
})

test('placement of a still layer: the drawing units as large as fit, centred in the box', () => {
  // The 1920 x 1000 box of case 02: 700 x 582.4, at (210.4, 56.8). Width decides the size: 700 / 480 per unit.
  const p = stripePlacement({ left: 210.4, top: 56.8, width: 700, height: 582.4 }, 700, 582.4)
  near(p.k, 700 / 480)
  near(p.x, 210.4)
  near(p.y, 56.8 + (582.4 - 320 * (700 / 480)) / 2)
})

test('placement of a layer caught mid-glide: read from where it is drawn, not from where it will land', () => {
  // A 960 x 640 layer (2 px per unit, units filling it) shown at half size, shrunk around its units' top-left corner
  // and moved 30 px right: its units are drawn at 1 px each, from (130, 50).
  const p = stripePlacement({ left: 130, top: 50, width: 480, height: 320 }, 960, 640)
  near(p.k, 1)
  near(p.x, 130)
  near(p.y, 50)
})

test('the glide starts by drawing the new layer where the old one was', () => {
  // New units at 2 px each from (100, 50) in a 960 x 640 layer; old ones at 1 px each from (130, 90).
  const g = glideFrom({ x: 130, y: 90, k: 1 }, { x: 100, y: 50, k: 2 }, 960, 640)
  assert.deepEqual(g, { transform: 'translate(30px, 40px) scale(0.5)', origin: '0px 0px' })
})

test('the glide turns around the units\' top-left corner, wherever the box leaves room', () => {
  // A 700 x 582.4 box: the units (700 x 466.7) sit 57.9 px below the box's top, so the glide turns around that point.
  const k = 700 / 480
  const g = glideFrom({ x: 0, y: 0, k }, { x: 10, y: 0, k }, 700, 582.4)
  assert.equal(g?.origin, '0px 57.87px')
})

test('no glide when the stripes stay where they are', () => {
  assert.equal(glideFrom({ x: 5, y: 6, k: 1.2 }, { x: 5, y: 6, k: 1.2 }, 700, 500), null)
})
