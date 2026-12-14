// Tests for how one of the browser's timing records becomes a file on the card.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fileOf } from './gather.js'

test('a downloaded file keeps its unpacked size', () => {
  assert.deepEqual(fileOf({ responseEnd: 50, decodedBodySize: 2048 }, 10), { at: 40, kb: 2 })
})

test('a file the browser re-checked with the server has no size', () => {
  // The browser had a copy and the server said it had not changed: the record has no body size.
  assert.deepEqual(fileOf({ responseEnd: 50, decodedBodySize: 0, transferSize: 300 }, 10), { at: 40, kb: null })
})

test('a browser that records no sizes gives no size', () => {
  assert.deepEqual(fileOf({ responseEnd: 50 }, 10), { at: 40, kb: null })
})
