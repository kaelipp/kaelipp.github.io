<script setup lang="ts">
// Route plate: a cut-corner panel under the project cards. Header bar with a channel selector, a lane diagram whose
// four lanes (one per route colour) bend at 45 degrees and merge into a node, a round badge with short codes,
// a barcode with a serial, and a hatched strip with a line counting what is drawn on the page.
// All wording is original filler and hidden from screen readers. Drawn in its own units: 520 x 200.
//
// Living part: the lane of the highlighted card (`active`) is thicker, with a small white dot running along it toward
// the node; the header's channel number and the readout's lane letter follow it. With reduced motion the dot is hidden.
const props = defineProps<{
  active: number | null // highlighted card, 0 = first
  colors: string[] // route colour of each lane, in card order
  introAt?: number // during the load sequence: when the frame starts tracing itself in (ms)
}>()

const LETTERS = ['A', 'B', 'C', 'D']
// Each lane starts at the left, runs right, bends at 45 degrees (across = down) and joins the bundle into the node.
const LANES = [
  'M 40 61 H 146 L 165.5 80.5 H 264',
  'M 40 79 H 150 L 156.5 85.5 H 264',
  'M 40 97 H 150 L 156.5 90.5 H 264',
  'M 40 115 H 146 L 165.5 95.5 H 264',
]
const LANE_Y = [61, 79, 97, 115]

// Barcode: bar widths and gaps worked out from the serial's digits, so it is the same on every visit.
const SERIAL = '00.26120-01003'
const bars = (() => {
  const digits = SERIAL.replace(/\D/g, '').repeat(2).slice(0, 19).split('').map(Number)
  const out: { x: number; w: number }[] = []
  let x = 380
  digits.forEach((d, i) => {
    const w = 1 + (d % 3)
    out.push({ x, w })
    x += w + 1 + ((d + i) % 3)
  })
  return out
})()

const lit = computed(() => props.active ?? 0)
const channel = computed(() => String(lit.value + 1).padStart(2, '0'))
// Load sequence: each part switches on at its own time after the frame starts (introAt + ms).
const at = (ms: number) => (props.introAt === undefined ? undefined : { '--at': `${props.introAt + ms}ms` })
const intro = computed(() => ({ intro: props.introAt !== undefined }))
</script>

<template>
  <svg viewBox="0 0 520 200" aria-hidden="true" focusable="false" class="pointer-events-none overflow-visible">
    <!-- Frame: cut corners top right and bottom left. pathLength="1" lets the trace-in animation count in fractions. -->
    <path
      class="frame"
      :class="intro"
      :style="at(0)"
      d="M 0.75 0.75 H 500 L 519.25 20 V 199.25 H 20 L 0.75 180 Z"
      pathLength="1"
      fill="#fff"
      stroke="#10243D"
      stroke-width="1.5"
    />
    <polygon class="part" :class="intro" :style="at(0)" points="506,0 520,0 520,14" fill="#FF7A2F" />

    <!-- Overline and header bar with the channel selector -->
    <g class="part" :class="intro" :style="at(300)">
      <rect x="16" y="4" width="5" height="5" fill="#10243D" />
      <text x="26" y="10" class="font-mono" font-size="8" fill="#10243D" fill-opacity="0.7">PNL.01 / project lanes / sys 26.12</text>
      <polygon points="10,15 488,15 500,27 500,39 10,39" fill="#10243D" />
      <polygon points="20,23 26,27 20,31" fill="#fff" />
      <text x="32" y="31" class="font-display" font-size="11" letter-spacing="1.2" fill="#fff">PROJECT LANES</text>
      <rect x="396" y="20" width="86" height="14" rx="3" fill="none" stroke="#B9DDF4" stroke-width="1" />
      <text x="439" y="30.5" text-anchor="middle" class="font-mono" font-size="9" fill="#B9DDF4">&#8249; CH {{ channel }}/04 &#8250;</text>
    </g>

    <!-- Lane diagram: letter boxes, lanes (navy edge under the colour), node, and short codes at the bends -->
    <g class="part" :class="intro" :style="at(450)">
      <g v-for="(d, i) in LANES" :key="d">
        <rect x="16" :y="LANE_Y[i]! - 6" width="12" height="12" fill="none" stroke="#10243D" stroke-width="1" />
        <text x="22" :y="LANE_Y[i]! + 3" text-anchor="middle" class="font-mono" font-size="9" fill="#10243D">{{ LETTERS[i] }}</text>
        <path :d="d" fill="none" stroke="#10243D" :stroke-width="i === lit ? 7 : 4.5" stroke-linejoin="miter" />
        <path :d="d" fill="none" :stroke="colors[i]" :stroke-width="i === lit ? 5 : 2.5" stroke-linejoin="miter" />
      </g>
      <!-- The running dot: a dash of almost no length with a round end, moved along the highlighted lane. -->
      <path
        :key="lit"
        class="pip"
        :d="LANES[lit]"
        pathLength="100"
        fill="none"
        stroke="#fff"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-dasharray="0.01 99.99"
      />
      <circle cx="274" cy="88" r="9" fill="#fff" stroke="#10243D" stroke-width="2" />
      <circle cx="274" cy="88" r="3" fill="#10243D" />
      <g class="font-mono" font-size="8" fill="#10243D" fill-opacity="0.7">
        <text x="136" y="54">s.026</text>
        <text x="136" y="131">b.120</text>
        <text x="264" y="72">+004</text>
      </g>
    </g>

    <!-- Badge, readout codes, and three tiny signs -->
    <g class="part" :class="intro" :style="at(600)">
      <circle cx="332" cy="69" r="15" fill="#10243D" />
      <text x="332" y="72.5" text-anchor="middle" class="font-mono" font-size="9" fill="#fff">026</text>
      <g class="font-mono" font-size="9" fill="#10243D" fill-opacity="0.75">
        <text x="356" y="63">rx//026120</text>
        <text x="356" y="75">k_0412 . lane {{ LETTERS[lit] }}</text>
        <text x="356" y="87">grid 8x12 / +004</text>
      </g>
      <g fill="none" stroke="#10243D" stroke-width="1">
        <rect x="318" y="97" width="12" height="12" />
        <rect x="334" y="97" width="12" height="12" />
        <rect x="350" y="97" width="12" height="12" />
      </g>
      <path d="M 321 100 l 4 3 -4 3" fill="none" stroke="#10243D" stroke-width="1.4" />
      <path d="M 335 108 l 6 -10 M 339 108 l 6 -10 M 343 108 l 3 -5" stroke="#10243D" stroke-width="1.2" />
      <circle cx="356" cy="103" r="2.5" fill="#FF7A2F" />
    </g>

    <!-- Barcode and serial -->
    <g class="part" :class="intro" :style="at(750)">
      <rect v-for="b in bars" :key="b.x" :x="b.x" y="117" :width="b.w" height="28" fill="#10243D" />
      <text x="490" y="157" text-anchor="end" class="font-mono" font-size="10" fill="#10243D" fill-opacity="0.7">{{ SERIAL }}</text>
    </g>

    <!-- Hatched strip (slanted bars) and the summary line -->
    <g class="part" :class="intro" :style="at(900)">
      <path v-for="k in 24" :key="k" :d="`M ${26 + (k - 1) * 8} 183 l 7 -12 h 3.5 l -7 12 z`" fill="#10243D" />
      <text x="228" y="181" class="font-mono" font-size="10" fill="#10243D" fill-opacity="0.7">sig. 4 routes / 1 stripe / 1 orbit</text>
    </g>
  </svg>
</template>

<style scoped>
/*
  The running dot is only shown when motion is allowed. opacity, not visibility: the page hides the whole plate with
  visibility when there is no room for it, and a child set to visibility: visible would still show inside a hidden parent.
*/
.pip {
  opacity: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .pip {
    opacity: 1;
    animation: run 2.4s linear infinite;
  }
  /*
    Frame traces itself in: one dash as long as the whole outline, slid into place from fully hidden.
    The second animation keeps the whole frame (its white fill too) hidden until then; otherwise the white panel would
    show on the sky blue before the orange stripe has swept the white area in.
  */
  .frame.intro {
    stroke-dasharray: 1;
    animation:
      trace 600ms var(--ease-out) var(--at) backwards,
      hidden-until var(--at) step-end;
  }
  /* The other parts switch on in hard cuts, one after another. */
  .part.intro {
    animation: hidden-until var(--at) step-end;
  }
}
/* Header motion switch off (useMotionOk.ts): main.css stops the dot; this hides it, as with reduced motion. */
html[data-motion='off'] .pip {
  opacity: 0;
}
/* The dash pattern repeats every 100 units (the lane's length); moving the offset by -100 carries the dot from start to end. */
@keyframes run {
  from {
    stroke-dashoffset: 0;
  }
  to {
    stroke-dashoffset: -100;
  }
}
@keyframes trace {
  from {
    stroke-dashoffset: 1;
  }
}
@keyframes hidden-until {
  from,
  to {
    opacity: 0;
  }
}
</style>
