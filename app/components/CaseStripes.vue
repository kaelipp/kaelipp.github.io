<script setup lang="ts">
// The panel's three stripes (white, orange, white) as their own layer, drawn in the case drawings' 480 x 320 units
// (the lane in utils/case-drawing-kit.ts). CasePanel.vue lays this layer exactly over the drawing and behind it: same
// box, same units, same fitting, so the main object sits on the stripes at any window size. The layer does not slide
// with the drawing between cases: it glides from the old case's place to the new one's (utils/stripe-glide.ts). It runs
// past its box (overflow visible); the frame cuts it off at its edges.
//
// Each stripe is 1600 units long, from 600 above the drawing's top: enough to cross the frame in any layout (in a very
// tall, narrow frame they leave through its right side before they reach its top).
// Entrance: with introAt (ms from the load sequence's 0), each stripe sweeps up along its slant from 1300 units lower,
// 60 and 50 ms apart (main.css, stripe-sweep), as the panel's frame is traced.
import { stripeRects } from '~/utils/case-drawing-kit'

const props = defineProps<{ introAt?: number }>()
const rects = stripeRects()
// Each stripe's start, after introAt.
const DELAYS = [100, 160, 210]
const sweep = (i: number) => (props.introAt === undefined ? undefined : { '--at': `${props.introAt + DELAYS[i]!}ms` })
</script>

<template>
  <svg viewBox="0 0 480 320" overflow="visible" aria-hidden="true">
    <g transform="skewX(-29)">
      <rect
        v-for="(r, i) in rects"
        :key="i"
        data-stripe
        :x="r.x"
        y="-600"
        :width="r.width"
        height="1600"
        :fill="r.fill"
        :class="{ 'stripe-sweep': introAt !== undefined }"
        :style="sweep(i)"
      />
    </g>
  </svg>
</template>
