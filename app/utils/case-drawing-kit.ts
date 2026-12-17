// What the case drawings share, in both views (drawings-3d.ts, drawings-2d.ts): the four cases, the two label sizes,
// the stripes and two small number helpers. Coordinates are in the drawings' own 480 x 320 units.
//
// Label sizes: 16 units by default; 11 on tall windows, where the drawing grows to up to 700 px wide (CasePanel.vue),
// so 11 units still print at about 16 px (11 x 700 / 480 = 16).
//
// The stripes (the orange lane the main object sits on): five bands side by side, three filled (white, orange, white),
// slanted 29 degrees. LANE gives the lane's left edge at height y0 and the bands' widths; laneLeft(y) is that edge at
// any other height. They are drawn in their own layer behind the drawing (CaseStripes.vue), inside skewX(-29).

export type CaseSlug = 'site-health-checker' | 'server-room-internship' | 'iot-pentester' | 'wordpress-maintenance'
export const CASE_SLUGS: CaseSlug[] = ['site-health-checker', 'server-room-internship', 'iot-pentester', 'wordpress-maintenance']
export type LabelSize = 11 | 16

const TAN = Math.tan((29 * Math.PI) / 180)
export const LANE = { xL: 190, y0: 160, widths: [46, 10, 16, 7, 6], fills: ['#FFFFFF', null, '#FF7A2F', null, '#FFFFFF'] }
export const LANE_WIDTH = LANE.widths.reduce((a, b) => a + b, 0)
export const laneLeft = (y: number) => LANE.xL + TAN * (LANE.y0 - y)

// The three filled stripes, each as x (in the skewed space, where the slant is undone), width and colour.
export function stripeRects(): { x: number; width: number; fill: string }[] {
  let x = LANE.xL + TAN * LANE.y0
  const out: { x: number; width: number; fill: string }[] = []
  LANE.widths.forEach((width, i) => {
    const fill = LANE.fills[i]
    if (fill) out.push({ x, width, fill })
    x += width
  })
  return out
}

// How far right of the drawing's centre (240) the orange stripe's middle crosses the drawing's middle height (160),
// in drawing units. The case panel uses it to place each case's stripes (CasePanel.vue).
export function orangeMidOffset(): number {
  const [white, gap, orange] = LANE.widths as [number, number, number]
  return laneLeft(160) + white + gap + orange / 2 - 240
}

// A number to one decimal place, for writing coordinates.
export const round1 = (n: number) => Math.round(n * 10) / 10
// 0, 1, ... n - 1.
export const indices = (n: number) => Array.from({ length: n }, (_, i) => i)
