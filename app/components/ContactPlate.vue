<script setup lang="ts">
// Contact plate on the About page (design D): a cut-corner plate like home's route plate, with a navy header bar
// ("contact", the section's real h2, and a "CH 03" tab, matching the header's "contact 03" chip), one row per
// contact, a barcode worked out from the page's serial, a hatched strip and two micro lines.
// Rows without an address read "to be added" and are not links; the addresses are added before publishing.
// introAt: during About's entrance, when the plate switches on, in ms (main.css, terminal moves). The plate flickers on
// like a sign; then the header bar comes on (+100), its title types (+120), the CH 03 tab flickers (+200), each row
// types in (+240, 60 ms apart), the barcode prints (+400), the hatched strip fills (+440) and the micro line types (+600).
const props = defineProps<{ contacts: { label: string; href: string }[]; introAt?: number }>()
const intro = computed(() => props.introAt !== undefined)
const at = (ms: number, more?: Record<string, string | number>) =>
  props.introAt === undefined ? undefined : { '--at': `${props.introAt + ms}ms`, ...more }

// Barcode: bar widths and gaps from the serial's digits (as RoutePlate.vue does), so it is the same on every visit.
const SERIAL = serial(2)
const bars = (() => {
  const digits = SERIAL.replace(/\D/g, '').repeat(2).slice(0, 19).split('').map(Number)
  const out: { x: number; w: number }[] = []
  let x = 0
  digits.forEach((d, i) => {
    const w = 1 + (d % 3)
    out.push({ x, w })
    x += w + 1 + ((d + i) % 3)
  })
  return out
})()
const barsWidth = bars.length ? bars[bars.length - 1]!.x + bars[bars.length - 1]!.w : 0
</script>

<template>
  <!--
    The plate is two boxes: a navy one cut at two corners, and a white one 2 px inside it cut the same way, so the navy
    shows as a 2 px outline that follows the cuts. (A border would be cut off at the corners by the clip-path.)
    scroll-mt-6: the header's "contact 03" link jumps here (/about#contact) and stops 24 px above the plate.
  -->
  <section
    id="contact"
    aria-labelledby="contact-title"
    class="plate scroll-mt-6 bg-ink p-[2px]"
    :class="{ 't-flicker': intro }"
    :style="at(0, { '--dur': '320ms' })"
  >
    <div class="face bg-white px-2.5 pb-4 pt-2">
      <div class="flex h-[26px] items-center justify-between bg-night px-2.5" :class="{ 't-on': intro }" :style="at(100)">
        <h2
          id="contact-title"
          class="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-white"
          :class="{ 't-type': intro }"
          :style="at(120, { '--n': 9, '--ms': '18ms' })"
        >
          <span class="h-[7px] w-[7px] bg-white" aria-hidden="true" />contact
        </h2>
        <span
          class="bg-chip px-3 font-mono text-[11px] leading-[18px] text-ink"
          :class="{ 't-flicker': intro }"
          :style="at(200, { '--dur': '160ms' })"
          aria-hidden="true"
          >CH 03</span
        >
      </div>
      <ul class="mt-4 space-y-2.5 px-2.5 font-mono text-xs">
        <li
          v-for="(c, i) in props.contacts"
          :key="c.label"
          class="flex justify-between gap-4 border-b border-ink/20 pb-1.5"
          :class="{ 't-type': intro }"
          :style="at(240 + i * 60, { '--n': 14, '--ms': '10ms' })"
        >
          <span>{{ c.label }}</span>
          <a v-if="c.href" :href="c.href" class="underline underline-offset-2">{{
            c.href.replace(/^mailto:|^https?:\/\//, '')
          }}</a>
          <span v-else class="text-ink/60">to be added</span>
        </li>
      </ul>
      <!-- Barcode, hatched strip and micro lines: decoration, hidden from screen readers. -->
      <div class="mt-5 flex items-end gap-5 px-2.5" aria-hidden="true">
        <svg
          :width="barsWidth"
          height="36"
          class="shrink-0"
          :class="{ 't-type': intro }"
          :style="at(400, { '--n': bars.length, '--ms': '10ms' })"
        >
          <rect v-for="b in bars" :key="b.x" :x="b.x" y="0" :width="b.w" height="36" fill="#10243D" />
        </svg>
        <!-- w-0 flex-1: takes the room left; without a width an SVG counts as 300 px wide and would widen the page. -->
        <svg class="mb-3 h-2.5 w-0 flex-1" :class="{ 't-type': intro }" :style="at(440, { '--n': 10, '--ms': '16ms' })">
          <defs>
            <pattern id="plate-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="3" height="6" fill="#10243D" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#plate-hatch)" />
        </svg>
      </div>
      <p
        class="mt-2 flex justify-between px-2.5 font-mono text-[10px] text-ink/70"
        :class="{ 't-type': intro }"
        :style="at(600, { '--n': 20, '--ms': '10ms' })"
        aria-hidden="true"
      >
        <span>{{ SERIAL }}</span><span>ch 03 / {{ props.contacts.length }} rows</span>
      </p>
    </div>
  </section>
</template>

<style scoped>
/* Cut corners, top left and bottom right, 16 px; the white face 2 px inside is cut 15 px, so the diagonal outline is
   about as thick as the straight ones. */
.plate {
  clip-path: polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px);
}
.face {
  clip-path: polygon(15px 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%, 0 15px);
}
</style>
