<script setup lang="ts">
// Draws a slowly turning wireframe object as flat SVG lines. One component for every wireframe on the site.
// Each drawing ("frame") takes three steps:
//   1. rotate:  turn every 3D point around the upright axis, then tilt it slightly towards the viewer;
//   2. flatten: keep x and y as the position on the page and use depth (z) only for step 3 (orthographic projection);
//   3. sort:    lines in front are drawn solid; lines behind the object are dashed, like hidden lines in a technical drawing.
// The first frame is drawn when the site is built, so the shape is already in the page's HTML before any script runs.
import type { Point3, WireShape } from '~/utils/wireframe-shapes'

const props = withDefaults(
  defineProps<{
    shape: WireShape
    /** Seconds for one full turn. */
    turnSeconds?: number
    /** Forward tilt in degrees: how far the viewer looks down onto the object. */
    tilt?: number
    /** Starting angle in degrees; also the pose shown when motion is switched off. */
    startAngle?: number
    ink?: string
    accent?: string
    /** Optional name of a shared value (useState) that receives the turning angle in whole degrees, 0 to 359. */
    report?: string
    /**
     * Optional entrance (About): for each line of the shape, in the shape's order, the moment it appears, in ms from
     * the load sequence's 0 (useIntroClock.ts). Until then the line is not drawn, so the object builds itself line by
     * line while it turns. Only while motion is allowed; otherwise the whole object shows at once.
     */
    build?: number[]
  }>(),
  { turnSeconds: 60, tilt: 22, startAngle: 35, ink: '#10243D', accent: '#FF7A2F' },
)

const UNIT = 100 // one shape unit = 100 SVG units
const DEG = Math.PI / 180
const tilt = props.tilt * DEG

// The viewBox is a square just large enough for the farthest point of the shape.
const extent = Math.max(...props.shape.lines.flatMap((l) => l.points.map((p) => Math.hypot(p[0], p[1], p[2]))))
const half = Math.ceil(extent * UNIT + 6)
const viewBox = `${-half} ${-half} ${half * 2} ${half * 2}`

// Steps 1 and 2: rotate by `spin` around the upright axis, then tilt. Returns [x, y, depth]; positive depth is nearer the viewer.
function view(p: Point3, spin: number): Point3 {
  const x = p[0] * Math.cos(spin) + p[2] * Math.sin(spin)
  const z = -p[0] * Math.sin(spin) + p[2] * Math.cos(spin)
  return [x, p[1] * Math.cos(tilt) - z * Math.sin(tilt), p[1] * Math.sin(tilt) + z * Math.cos(tilt)]
}

// Step 3: a point is hidden when it is behind the centre and, if the shape has a solid ball, inside the ball's outline.
// A shape whose lines carry normals (the wire ring) uses those instead: see draw().
const ball = props.shape.occluder ? (props.shape.occluder * 1.001) ** 2 : Infinity
const isHidden = (q: Point3) => q[2] < 0 && q[0] * q[0] + q[1] * q[1] <= ball

const toPage = (q: Point3) => `${(q[0] * UNIT).toFixed(1)} ${(-q[1] * UNIT).toFixed(1)}`

interface Frame {
  inkFront: string
  inkBack: string
  accentFront: string
  accentBack: string
  marker: { x: number; y: number; hidden: boolean } | null
}

// Builds the four SVG path strings for one angle. A line is split into runs each time it passes from front to back.
// shown: during an entrance, which lines (by their place in the shape) are drawn yet; all of them when not given.
function draw(angle: number, shown?: (index: number) => boolean): Frame {
  const out = { inkFront: '', inkBack: '', accentFront: '', accentBack: '' }
  for (const [index, line] of props.shape.lines.entries()) {
    if (shown && !shown(index)) continue
    const spin = line.fixed ? 0 : angle
    const tone = line.tone === 'accent' ? 'accent' : 'ink'
    let side: boolean | null = null
    let prev = ''
    for (let i = 0; i < line.points.length; i++) {
      const q = view(line.points[i]!, spin)
      // With normals (the wire ring), hidden = the surface faces away from the viewer (turned the same way as the point).
      const n = line.normals?.[i]
      const hidden = n ? view(n, spin)[2] < 0 : isHidden(q)
      const pt = toPage(q)
      const key = (tone + (hidden ? 'Back' : 'Front')) as keyof typeof out
      // Start a new run from the previous point, so front and back runs meet without a gap.
      if (hidden !== side) {
        out[key] += `M${prev || pt}`
        side = hidden
        if (!prev) {
          prev = pt // first point of the line: the move above already placed it
          continue
        }
      }
      out[key] += `L${pt}`
      prev = pt
    }
  }
  let marker: Frame['marker'] = null
  const m = props.shape.marker
  if (m) {
    const line = props.shape.lines[m.line]
    const lap = ((((angle / (2 * Math.PI)) * m.lapsPerTurn) % 1) + 1) % 1 // 0 to 1: how far along its lap the marker is
    const q = view(line.points[Math.floor(lap * (line.points.length - 1))], line.fixed ? 0 : angle)
    marker = { x: q[0] * UNIT, y: -q[1] * UNIT, hidden: isHidden(q) }
  }
  return { ...out, marker }
}

// Entrance: while `building`, each frame draws only the lines whose moment has come (props.build).
const clock = props.build ? useIntroClock() : null
let building = !!props.build
function shownNow(): ((index: number) => boolean) | undefined {
  if (!building || !clock || !props.build) return undefined
  const t = clock.elapsed()
  if (t >= Math.max(...props.build)) {
    building = false // every line is in: from now on the object draws whole, as usual
    return undefined
  }
  return (index) => (props.build![index] ?? 0) <= t
}

let angle = props.startAngle * DEG
// With an entrance, the first drawing is empty; the first frame on screen (onMounted, below) draws what is due.
const frame = shallowRef(draw(angle, building ? () => false : undefined))

// Shared angle (only when `report` names one): other parts of the page, such as the home page's micro-text and dial,
// read it. It changes only when the whole-degree value changes, about six times a second at one turn per minute.
const reported = props.report ? useState<number>(props.report, () => props.startAngle) : null
function share() {
  if (!reported) return
  const deg = ((Math.round(angle / DEG) % 360) + 360) % 360
  if (deg !== reported.value) reported.value = deg
}

// Animation: runs only while the object is on screen, the tab is visible, and motion is allowed
// (useMotionOk.ts: the device's reduce-motion setting and the header's motion switch).
const el = ref<SVGSVGElement | null>(null)
let raf = 0
let last = 0
let onScreen = true
const motion = useMotionOk()
let observer: IntersectionObserver | null = null

function tick(now: number) {
  raf = requestAnimationFrame(tick)
  if (last && now - last < 33) return // at most about 30 drawings per second
  const dt = last ? Math.min(now - last, 100) : 0
  last = now
  angle += (dt / 1000) * ((2 * Math.PI) / props.turnSeconds)
  frame.value = draw(angle, shownNow())
  share()
}

function update() {
  // Motion not allowed (or switched off during the entrance): the whole object shows at once, standing still.
  if (building && !motion.value) {
    building = false
    frame.value = draw(angle)
  }
  const run = onScreen && !document.hidden && motion.value
  if (run && !raf) {
    last = 0
    raf = requestAnimationFrame(tick)
  } else if (!run && raf) {
    cancelAnimationFrame(raf)
    raf = 0
  }
}

watch(motion, update)
onMounted(() => {
  document.addEventListener('visibilitychange', update)
  observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    update()
  })
  if (el.value) observer.observe(el.value)
  share() // a new globe starts at its starting angle; the shared value may still hold the last page's angle
  if (building) frame.value = draw(angle, shownNow())
  update()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  raf = 0
  document.removeEventListener('visibilitychange', update)
  observer?.disconnect()
})
</script>

<template>
  <!-- Decorative: hidden from screen readers and never catches clicks. -->
  <svg ref="el" :viewBox="viewBox" class="pointer-events-none" aria-hidden="true" focusable="false">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path :d="frame.inkBack" :stroke="ink" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="3 4" vector-effect="non-scaling-stroke" />
      <path :d="frame.accentBack" :stroke="accent" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="3 4" vector-effect="non-scaling-stroke" />
      <path :d="frame.inkFront" :stroke="ink" stroke-width="1.25" vector-effect="non-scaling-stroke" />
      <path :d="frame.accentFront" :stroke="accent" stroke-width="1.5" vector-effect="non-scaling-stroke" />
    </g>
    <rect
      v-if="frame.marker"
      :x="(frame.marker.x - 4).toFixed(1)"
      :y="(frame.marker.y - 4).toFixed(1)"
      width="8"
      height="8"
      :fill="accent"
      :fill-opacity="frame.marker.hidden ? 0.35 : 1"
    />
  </svg>
</template>
