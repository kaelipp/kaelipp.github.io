// The boot card itself. nuxt.config.ts writes this script (bundled by inline.js) at the very start of every page's
// <body>, so it runs before the browser has drawn anything of the page. It does nothing unless head.js marked the page
// root with data-boot="on".
//
// Life of the card, with T = milliseconds since the card appeared:
// 1. It is put in front of the page (draw.js). The page's animations are paused under it (card.css).
// 2. Each frame it reads what has really loaded (gather.js), works out each check (model.js) and redraws.
// 3. window.__boot.ready() is called by the site once its script has started (plugins/00.boot-hold.client.ts); the
//    site then waits for window.__boot.done before it starts the page.
// 4. The exit starts at exitAt (model.js): the latest of the shortest boot, the page being ready (the site's script
//    has started and the card's fonts have arrived) and 200 ms after the last check settled; never later than the cap.
//    It lasts EXIT_MS.
// 5. finish(): the card is removed, the page's animations are released and `done` is fulfilled, so the site starts the
//    page and its entrance plays from the beginning.
// A timer finishes the card at the cap even if no frames are drawn (for example a tab put in the background), so the
// page is always released.
import { exitAt, pageInfo, slotAt, checkState, progress, CHECKS, CAP_MS, EXIT_MS } from './model.js'
import { buildCard, render } from './draw.js'
import { watch, gather } from './gather.js'

function start() {
  const html = document.documentElement
  const t0 = performance.now()
  const now = () => performance.now() - t0
  // Which page this is (serial and node line). __BOOT_BASE__ and __BOOT_CODES__ are written in when the site is built.
  const info = pageInfo(location.pathname, __BOOT_BASE__, __BOOT_CODES__)

  const root = document.createElement('div')
  root.id = 'boot'
  root.setAttribute('aria-hidden', 'true') // decoration only: screen readers read the page underneath
  root.dataset.serial = info.serial
  document.body.prepend(root)
  const card = buildCard(root, info)
  const w = watch(t0)

  // Fit the 1440 x 900 stage into the window.
  const fit = () => card.stage.style.setProperty('--s', Math.min(innerWidth / 1440, innerHeight / 900))
  fit()
  addEventListener('resize', fit)

  let appReadyAt = Infinity // when the site's script started
  let fontsInAt = Infinity // when the card's fonts arrived
  let exitStart = null // when the exit started, null before
  let p = 0 // the ld bar's fill
  let finished = false
  let release
  const done = new Promise((resolve) => (release = resolve))
  window.__boot = {
    ready() {
      if (appReadyAt === Infinity) appReadyAt = now()
    },
    done,
  }

  // Once the site's stylesheet (which names the fonts) has loaded: load the card's two fonts, and wait until the
  // browser has settled every font the page asked for, which completes the fonts check's list.
  const css = document.querySelector('link[rel=stylesheet]:not([disabled])')
  const afterCss = () => {
    Promise.all([document.fonts.load('400 13px "IBM Plex Mono"'), document.fonts.load('400 64px Michroma')]).then(
      ([mono, disp]) => {
        if (mono.length && disp.length) fontsInAt = now()
      },
    )
    requestAnimationFrame(() => document.fonts.ready.then(() => (w.fontsKnown = true)))
  }
  if (css && css.sheet) afterCss()
  else if (css) css.addEventListener('load', afterCss)

  // Skip: a click, a tap, a scroll or any key starts the exit at once. The card covers the page, so a click lands on
  // the card and never opens anything underneath. Nothing is blocked: a key still does its normal job.
  const SKIP = ['pointerdown', 'keydown', 'wheel', 'touchmove']
  const skip = () => {
    if (exitStart === null) exitStart = now()
  }
  for (const type of SKIP) addEventListener(type, skip, { passive: true })

  // Back/forward: a browser can keep a page it left and show it again as it was. If the card was still on it, it goes
  // at once instead of showing frozen part-way.
  const restored = (e) => {
    if (e.persisted) finish()
  }
  addEventListener('pageshow', restored)

  function finish() {
    if (finished) return
    finished = true
    removeEventListener('resize', fit)
    for (const type of SKIP) removeEventListener(type, skip)
    removeEventListener('pageshow', restored)
    root.remove()
    delete html.dataset.boot
    release()
  }

  // One frame.
  function tick() {
    if (finished) return
    const T = now()
    const files = gather(t0, w)
    const states = CHECKS.map((c, i) => checkState(files[c.key] || [], slotAt(i), T, c.key !== 'font' || w.fontsKnown))
    p = progress(states, p)
    if (exitStart === null) {
      const at = exitAt({
        readyAt: Math.max(appReadyAt, fontsInAt),
        lastTickAt: Math.max(...states.map((s) => s.settledAt)),
      })
      if (T >= at) exitStart = at
    }
    if (exitStart !== null && T >= exitStart + EXIT_MS) {
      finish()
      return
    }
    render(card, T, { exitStart: exitStart ?? Infinity, states, p, fontsIn: T >= fontsInAt })
    requestAnimationFrame(tick)
  }

  tick() // draw the first frame now, before the browser first paints
  setTimeout(finish, CAP_MS + EXIT_MS)
}

if (document.documentElement.dataset.boot === 'on') start()
