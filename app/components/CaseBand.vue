<script setup lang="ts">
// Band on a case page, like the colour bands on the home page: it comes out of the title bar's end piece (CaseBar.vue),
// runs down the right side, turns round one bend and runs left along the foot of the page, out of the window's left
// edge. It has the case's own colour (`color`, the same as the end piece) and a thin navy line just inside its inner
// edge that ends in a dot at the page's left margin.
//
// The band fills a box in the case page ([slug].vue) that reaches from the title bar's foot to the closing bar's top,
// so its length is set by the page layout: a longer case text makes a longer band, with no measuring script.
// The parts that change length (the leg and the foot) are plain boxes; the bend never changes size, so it is a fixed
// 72 x 72 drawing. Both edges of the bend turn round one shared centre (the drawing's top-left corner): the outer edge
// at 72 px from it, the inner edge at 24 px, so the band stays 48 px wide all the way round.
//
// Halftone (utils/halftone.ts): navy dots at half strength in two patches, each a fixed-size drawing pinned to one end:
//   - top: the first 480 px of the leg; the dots are biggest (9 px across) at the title bar and gone 480 px down;
//   - corner: a 412 x 412 drawing at the bend; the dots are biggest at the bend's middle point (388, 388 in the
//     drawing) and gone 340 px from it, along the leg and along the foot. The drawing also covers page around the
//     bend, so its dots are clipped to the band's own outline.
// Between the patches the band is plain colour. Label: "zn." and the case number, running down the top of the leg.
//
// From 1280 px wide only (hidden xl:block); narrower windows keep the closing bar's navy rule instead.
// Decoration only: hidden from screen readers, and pointer-events-none lets clicks pass through to the page.
//
// Entrance (the case page's first showing in a visit, [slug].vue): introAt is when the leg starts to be wiped in from
// the top (700 ms); the top patch of dots follows 300 ms later (600 ms); the bend, the foot and the corner dots fade in
// 600 ms after introAt (main.css, plotter moves). Without introAt the band is simply there.
import { halftone } from '~/utils/halftone'

const props = defineProps<{ color: string; number: string; introAt?: number }>()
const at = (ms: number, more: Record<string, string | number> = {}) =>
  props.introAt === undefined ? undefined : { '--at': `${props.introAt + ms}ms`, ...more }
const intro = computed(() => props.introAt !== undefined)

// Top patch, without the dots that would come within 4 px of the label. The label's box, as measured in the browser:
// x 14.5 to 26.5, y 14 to 52.2; plus 4 px all round and rounded outward: x 10 to 31, y 10 to 57.
const topDots = halftone(48, 480, 12, 4.5, (x, y) => 1 - y / 480).filter(
  (d) => !(d.x + d.r > 10 && d.x - d.r < 31 && d.y + d.r > 10 && d.y - d.r < 57),
)
const cornerDots = halftone(412, 412, 12, 4.5, (x, y) => 1 - Math.hypot(x - 388, y - 388) / 340)
// The band's outline inside the corner drawing: leg (x 364 to 412), bend round (340, 340), foot (y 364 to 412).
const cornerClip = useId()
</script>

<template>
  <div data-band aria-hidden="true" class="pointer-events-none absolute inset-0 hidden xl:block">
    <!-- Leg: down the right side, 48 px wide, lined up with the end piece (32 px from the window's right edge). -->
    <div
      data-band-part="leg"
      class="absolute bottom-[72px] right-8 top-0 w-12"
      :class="{ 'p-wipe-down': intro }"
      :style="{ background: color, ...at(0, { '--dur': '700ms' }) }"
    >
      <!-- Edge line, 8 px inside the leg's left edge. -->
      <span class="absolute bottom-0 left-2 top-3 w-px bg-ink" />
    </div>

    <!-- Bend: the leg on the right half (x 24 to 72), the foot on the lower half (y 24 to 72). -->
    <svg
      data-band-part="bend"
      class="absolute bottom-0 right-8"
      :class="{ 'p-fade': intro }"
      :style="at(600, { '--dur': '200ms' })"
      width="72"
      height="72"
    >
      <path d="M24 0 H72 A72 72 0 0 1 0 72 V24 A24 24 0 0 0 24 0 Z" :fill="color" />
      <!-- The edge line turns round the same centre, 32 px from it (8 px inside the inner edge). -->
      <path d="M32 0 A32 32 0 0 1 0 32" fill="none" stroke="#10243D" stroke-width="1" />
    </svg>

    <!-- Foot: from the window's left edge to the bend, 48 px tall. -->
    <div
      data-band-part="foot"
      class="absolute bottom-0 left-0 right-[104px] h-12"
      :class="{ 'p-fade': intro }"
      :style="{ background: color, ...at(600, { '--dur': '200ms' }) }"
    >
      <!-- Edge line, 8 px inside the foot's top edge, from the page's left margin (x 40), where it ends in a dot. -->
      <span class="absolute left-10 right-0 top-2 h-px bg-ink" />
      <span class="absolute left-[37px] top-[5px] h-1.5 w-1.5 rounded-full bg-ink" />
    </div>

    <!-- Top patch and label, over the top of the leg (an SVG cuts off what passes its edges). -->
    <svg
      data-band-dots="top"
      class="absolute right-8 top-0"
      :class="{ 'p-wipe-down': intro }"
      :style="at(300, { '--dur': '600ms' })"
      width="48"
      height="480"
    >
      <g fill="#10243D" fill-opacity="0.5">
        <circle v-for="d in topDots" :key="`${d.x}-${d.y}`" :cx="d.x" :cy="d.y" :r="d.r" />
      </g>
      <!-- Turned a quarter round its square, so the text runs down the leg. -->
      <g data-band-label transform="rotate(90 24 14)">
        <HeroBandLabel :label="{ x: 24, y: 14, text: `zn.${number}` }" color="#10243D" />
      </g>
    </svg>

    <!-- Corner patch, over the bend and the ends of the leg and the foot. -->
    <svg
      data-band-dots="corner"
      class="absolute bottom-0 right-8"
      :class="{ 'p-fade': intro }"
      :style="at(600, { '--dur': '200ms' })"
      width="412"
      height="412"
    >
      <defs>
        <clipPath :id="cornerClip">
          <path d="M364 0 H412 V340 A72 72 0 0 1 340 412 H0 V364 H340 A24 24 0 0 0 364 340 Z" />
        </clipPath>
      </defs>
      <g :clip-path="`url(#${cornerClip})`" fill="#10243D" fill-opacity="0.5">
        <circle v-for="d in cornerDots" :key="`${d.x}-${d.y}`" :cx="d.x" :cy="d.y" :r="d.r" />
      </g>
    </svg>
  </div>
</template>
