// The plot: during a case page's entrance (option B "plotter", chosen 2026-12-10; sketch: sketches/case-entrance.html),
// the case's line drawing is drawn line by line by one pen, as a plotter draws. CasePanel.vue calls plotDrawing() once,
// when the page first shows in a visit.
//
// Drawing a line uses the dash of its outline (stroke-dasharray). The dash is made exactly as long as the line, with a
// gap just as long after it; sliding the dash along (stroke-dashoffset, from the line's length to 0) draws the line
// out from its start. Every line in a drawing gets its share of PLOT_MS by its length, so the pen seems to move at one
// steady speed (linear, as a machine moves); a line overlaps the one before by a fifth, so the pen never stops.
// While the pen draws a white line, the line is orange; it turns white once drawn. A filled shape gets its fill (the
// panel's sky blue, which hides the stripes behind it) right after its outline.
//
// Order: the biggest shape first (the rack, the Raspberry Pi, the report), then the others as written in the drawing,
// then the connecting lines (data-link), then the labels one by one (data-label): the node where the leader touches
// its object (data-node, a dot or a small square), the leader, the name tag's box (data-tagbox), the text typing.
// A label with no leader (a name printed on its object in the 2D view) only types.
// Dashed lines cannot be drawn this way (their dash is already the dashes), so they come on in one cut when the pen
// gets to them. Faces, dots and small solid marks with no outline, and words printed on a part (the field names on
// the 3D card), come on when the shape they belong to is done.
//
// Every animation counts from the load sequence's 0 (align, from useIntroClock.ts), like the page's CSS moves; a page
// that starts late simply joins the plot where it has got to. All of them only hide parts until their time
// (fill: 'backwards'), so when they are over the drawing is exactly as written.
// Returns a function that ends the plot at once (the header's motion switch turned off mid-plot).
export const PLOT_MS = 800
// When the labels start, after the plot, and their gaps: they shrink, so the last ones follow each other faster.
const LABEL_GAP_MS = [0, 70, 130, 180, 220, 250]
const ACCENT = '#FF7A2F'

export function plotDrawing(svg: SVGSVGElement, startMs: number, ease: string, align: (a: Animation) => void): () => void {
  const anims: Animation[] = []
  const add = (el: Element, keyframes: Keyframe[], delay: number, duration: number, easing = 'linear') => {
    const a = el.animate(keyframes, { delay, duration, easing, fill: 'backwards' })
    align(a)
    anims.push(a)
    return a
  }
  const fadeIn = (el: Element, at: number, ms: number) => add(el, [{ opacity: 0 }, { opacity: 1 }], at, ms, ease)
  const lineLength = (el: Element) => {
    try {
      return (el as SVGGeometryElement).getTotalLength()
    } catch {
      return 0
    }
  }
  // Draws one line from its start (see the top of this file); the dash is removed again once it is drawn.
  const draw = (el: SVGGeometryElement, length: number, at: number, ms: number, easing: string) => {
    el.style.strokeDasharray = `${length} ${length}`
    add(el, [{ strokeDashoffset: length }, { strokeDashoffset: 0 }], at, ms, easing)
      .finished.then(() => (el.style.strokeDasharray = ''))
      .catch(() => {})
  }

  const parts = [...svg.children].filter((el) => el.tagName !== 'defs' && el.tagName !== 'title')
  const labels = parts.filter((el) => el.matches('[data-label]'))
  const links = parts.filter((el) => !labels.includes(el) && el.matches('[data-link]'))
  const shapes = parts.filter((el) => !labels.includes(el) && !links.includes(el))
  const area = (el: Element) => {
    const b = (el as SVGGraphicsElement).getBBox()
    return b.width * b.height
  }
  const biggest = shapes.reduce<Element | null>((a, b) => (!a || area(b) > area(a) ? b : a), null)
  const order = [...(biggest ? [biggest] : []), ...shapes.filter((s) => s !== biggest), ...links]

  // The pieces of each part: the lines and shapes inside it (or the part itself, when it is one).
  const GEOMETRY = 'path, rect, circle, ellipse, line, polyline, polygon'
  const pieces = (el: Element) => (el.matches(GEOMETRY) ? [el] : [...el.querySelectorAll(GEOMETRY)]) as SVGGeometryElement[]
  const has = (el: Element, attr: 'stroke' | 'fill') => {
    const v = el.getAttribute(attr)
    return !!v && v !== 'none'
  }

  // Each line's share of the time: its length, short ones counted as at least 60 units, so the pen does not flick past
  // them. Then scaled so that the whole plot, with the overlaps, takes PLOT_MS.
  const lines = order.flatMap(pieces).filter((el) => has(el, 'stroke'))
  const weight = new Map(lines.map((el) => [el, Math.max(60, lineLength(el))]))
  const total = [...weight.values()].reduce((sum, n) => sum + n, 0) * 0.8 || 1

  let pen = startMs
  for (const part of order) {
    for (const el of pieces(part).filter((p) => has(p, 'stroke'))) {
      const ms = (weight.get(el)! / total) * PLOT_MS
      const length = lineLength(el)
      if (el.hasAttribute('stroke-dasharray') || length === 0) {
        add(el, [{ opacity: 0 }, { opacity: 1 }], pen, 1, 'step-end')
      } else {
        draw(el, length, pen, ms, 'linear')
        // Orange while the pen draws a white line (the sky bands under connecting lines keep their colour).
        const stroke = el.getAttribute('stroke')!
        if (stroke.toUpperCase() === '#FFFFFF') {
          add(el, [{ stroke: ACCENT }, { stroke: ACCENT, offset: 0.99 }, { stroke }], pen, ms + 120, 'step-end')
        }
      }
      if (has(el, 'fill')) add(el, [{ fillOpacity: 0 }, { fillOpacity: 1 }], pen + ms, 150, ease)
      pen += ms * 0.8
    }
    // Solid marks with no outline (faces, indicator lights, pins, priority marks) and printed words: on once their shape
    // is drawn.
    for (const el of pieces(part).filter((p) => !has(p, 'stroke') && has(p, 'fill'))) fadeIn(el, pen, 150)
    for (const el of part.querySelectorAll('text')) fadeIn(el, pen, 150)
  }

  // Labels: the node, the leader drawn out from it, the tag's box, then the text typing (10 ms a character). The text is
  // uncovered from its left edge one character at a time (the drawings' labels are in a monospace font, so the steps
  // are equal); a label of several lines types them side by side, so it takes as many steps as its longest line.
  const from = pen + 40
  labels.forEach((g, i) => {
    const at = from + (LABEL_GAP_MS[i] ?? LABEL_GAP_MS[LABEL_GAP_MS.length - 1]! + (i - LABEL_GAP_MS.length + 1) * 20)
    const leader = g.querySelector('path')
    const node = g.querySelector('[data-node]')
    const tagBox = g.querySelector('[data-tagbox]')
    const text = g.querySelector('text')
    if (node) fadeIn(node, at, 120)
    if (leader) draw(leader, lineLength(leader), at, 200, ease)
    if (tagBox) fadeIn(tagBox, at + 140, 120)
    if (text) {
      const spans = [...text.querySelectorAll('tspan')]
      const n = Math.max(1, ...(spans.length ? spans : [text]).map((t) => (t.textContent ?? '').trim().length))
      const typeAt = leader ? at + 160 : at
      add(text, [{ clipPath: 'inset(-4px 100% -4px -4px)' }, { clipPath: 'inset(-4px 0% -4px -4px)' }], typeAt, n * 10, `steps(${n}, end)`)
    }
  })

  return () => anims.forEach((a) => a.finish())
}
