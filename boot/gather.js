// Reads what the page has really loaded, for the boot card's five file checks. Nothing here is invented: the expected
// files come from the page's own HTML, the arrival times and sizes from the browser's own timing records (the
// Performance API, the same numbers as the browser's Network panel).
//
// Expected files, by check:
//   html    the page itself (the "navigation" record)
//   style   the stylesheet links that are switched on (Nuxt also writes some switched-off ones; they never load)
//   script  the script files the page asks the browser to fetch early (modulepreload links)
//   data    the page's data file (the preload link with as="fetch", _payload.json)
//   font    the font files: each one the browser has started to load counts as expected; the list is complete once the
//           stylesheet has loaded and the browser has settled its fonts (watch().fontsKnown)
// A file counts as arrived when its download has finished (responseEnd). Sizes are unpacked sizes (decodedBodySize),
// so a file the browser already had in its cache shows the same size as a fresh download. Some records have no size:
// a file the browser re-checked with the server (it had a copy and the server said it had not changed), or any file
// in a browser that does not record sizes. Such a file has no size (null), and its check shows none.
// Times are turned into card time: milliseconds since the card appeared (t0).

const LINKS = {
  style: 'link[rel=stylesheet]:not([disabled])',
  script: 'link[rel=modulepreload]',
  data: 'link[rel=preload][as=fetch]',
}

// Starts listening for files that fail to load, and for the moment the list of fonts is complete.
// Returns the state gather() reads: `failed` maps a file's address to the card time its error came in.
export function watch(t0) {
  const w = { failed: new Map(), fontsKnown: false }
  for (const sel of Object.values(LINKS)) {
    for (const link of document.querySelectorAll(sel)) {
      link.addEventListener('error', () => w.failed.set(link.href, performance.now() - t0))
    }
  }
  return w
}

// One of the browser's timing records as a file on the card: when it arrived (card time) and its size in kilobytes.
export function fileOf(e, t0) {
  return { at: e.responseEnd - t0, kb: e.decodedBodySize > 0 ? e.decodedBodySize / 1024 : null }
}

// Every check's files at this moment: { html: [...], style: [...], ... }, each file { at, kb, failed }.
export function gather(t0, w) {
  const records = new Map(performance.getEntriesByType('resource').map((e) => [e.name, e]))
  const arrived = (e) => fileOf(e, t0)
  const waiting = { at: Infinity, kb: 0 }
  const files = {}

  const nav = performance.getEntriesByType('navigation')[0]
  files.html = [nav && nav.responseEnd > 0 ? arrived(nav) : waiting]

  for (const [key, sel] of Object.entries(LINKS)) {
    files[key] = [...document.querySelectorAll(sel)].map((link) => {
      if (w.failed.has(link.href)) return { at: w.failed.get(link.href), kb: 0, failed: true }
      const e = records.get(link.href)
      return e && e.responseEnd > 0 ? arrived(e) : waiting
    })
  }

  // Fonts: the font files that have arrived, plus one waiting entry for each font the browser is still loading.
  // A font that could not be loaded counts as failed.
  const fontFiles = [...records.values()].filter((e) => /\.woff2(\?|$)/.test(e.name) && e.responseEnd > 0).map(arrived)
  const faces = [...document.fonts]
  const loading = faces.filter((f) => f.status === 'loading').length
  const failedFaces = faces.filter((f) => f.status === 'error').length
  files.font = [
    ...fontFiles,
    ...Array.from({ length: loading }, () => waiting),
    ...Array.from({ length: failedFaces }, () => ({ at: 0, kb: 0, failed: true })),
  ]
  return files
}
