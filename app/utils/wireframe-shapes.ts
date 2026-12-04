// Shape data for <WireframeObject>. A shape is a list of 3D lines; each line is a list of points.
// Units: the globe has radius 1 and is centred on (0, 0, 0). x points right, y points up, z points towards the viewer.
// New objects (the network graph and background objects) are added here as data; the drawing code stays the same.

export type Point3 = [number, number, number]

export interface WireLine {
  points: Point3[]
  /** Line colour: navy ink unless set to 'accent' (orange). */
  tone?: 'ink' | 'accent'
  /** true: the line does not turn with the object (used for orbit rings). */
  fixed?: boolean
}

export interface WireShape {
  lines: WireLine[]
  /** Radius of an imaginary solid ball that hides the lines behind it. Without it, every far-side line is dashed. */
  occluder?: number
  /** Small orange square that travels along one line: which line, and how many laps per turn of the object. */
  marker?: { line: number; lapsPerTurn: number }
}

const TAU = Math.PI * 2
const DEG = Math.PI / 180

/** Points around a closed loop; the first point is repeated at the end so the line closes. */
function loop(segments: number, at: (t: number) => Point3): Point3[] {
  return Array.from({ length: segments + 1 }, (_, i) => at((i / segments) * TAU))
}

/** A flat ring of radius r: tipped back by `tipDeg`, then turned in the picture plane by `rollDeg`. */
function ring(r: number, tipDeg: number, rollDeg: number): Point3[] {
  const tip = tipDeg * DEG
  const roll = rollDeg * DEG
  return loop(72, (t) => {
    const x = r * Math.cos(t)
    const flatZ = r * Math.sin(t)
    const y = -flatZ * Math.sin(tip)
    const z = flatZ * Math.cos(tip)
    return [x * Math.cos(roll) - y * Math.sin(roll), x * Math.sin(roll) + y * Math.cos(roll), z]
  })
}

/** Wire globe: five latitude rings (every 30 degrees) and six meridians, plus two orbit rings; one ring and the marker in orange. */
export const globe: WireShape = (() => {
  const lines: WireLine[] = []
  for (const lat of [-60, -30, 0, 30, 60]) {
    const r = Math.cos(lat * DEG)
    const y = Math.sin(lat * DEG)
    lines.push({ points: loop(48, (t) => [r * Math.cos(t), y, r * Math.sin(t)]) })
  }
  for (let k = 0; k < 6; k++) {
    const lon = k * 30 * DEG
    lines.push({ points: loop(48, (t) => [Math.cos(t) * Math.cos(lon), Math.sin(t), Math.cos(t) * Math.sin(lon)]) })
  }
  lines.push({ points: ring(1.42, 72, 20), fixed: true })
  lines.push({ points: ring(1.3, 83, -29), fixed: true, tone: 'accent' })
  return { lines, occluder: 1, marker: { line: lines.length - 2, lapsPerTurn: 3 } }
})()
