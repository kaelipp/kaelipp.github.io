// The boot card itself. nuxt.config.ts writes this script (bundled by inline.js) at the very start of every page's
// <body>, so it runs before the browser has drawn anything of the page. It does nothing unless head.js marked the page
// root with data-boot="on".
//
// Life of the card, with T = milliseconds since the card appeared:
// 1. It is put in front of the page. The page's animations are paused under it (card.css).
// 2. window.__boot.ready() is called by the site once its script has started (plugins/00.boot-hold.client.ts); the
//    site then waits for window.__boot.done before it starts the page.
// 3. The exit starts at exitAt (model.js): the latest of the shortest boot, the site being ready, and the last check;
//    never later than the cap. It lasts EXIT_MS.
// 4. finish(): the card is removed, the page's animations are released and `done` is resolved, so the site starts the
//    page and its entrance plays from the beginning.
// A timer finishes the card at the cap even if no frames are drawn (for example a tab put in the background), so the
// page is always released.
import { exitAt, pageInfo, CAP_MS, EXIT_MS } from './model.js'

function start() {
  const html = document.documentElement
  const t0 = performance.now()
  // Which page this is (serial and node line). __BOOT_BASE__ and __BOOT_CODES__ are written in when the site is built.
  const info = pageInfo(location.pathname, __BOOT_BASE__, __BOOT_CODES__)

  const root = document.createElement('div')
  root.id = 'boot'
  root.setAttribute('aria-hidden', 'true') // decoration only: screen readers read the page underneath
  root.dataset.serial = info.serial
  document.body.prepend(root)

  let readyAt = Infinity // when the site's script started (T)
  let exitStart = null // when the exit started (T), null before
  let finished = false
  let release
  const done = new Promise((resolve) => (release = resolve))
  window.__boot = {
    ready() {
      if (readyAt === Infinity) readyAt = performance.now() - t0
    },
    done,
  }

  function finish() {
    if (finished) return
    finished = true
    root.remove()
    delete html.dataset.boot
    release()
  }

  // One frame: decide whether the exit starts now, and finish once it is over.
  function tick() {
    if (finished) return
    const T = performance.now() - t0
    if (exitStart === null) {
      const at = exitAt({ readyAt, lastTickAt: 0 })
      if (T >= at) exitStart = at
    }
    if (exitStart !== null && T >= exitStart + EXIT_MS) {
      finish()
      return
    }
    requestAnimationFrame(tick)
  }

  requestAnimationFrame(tick)
  setTimeout(finish, CAP_MS + EXIT_MS)
}

if (document.documentElement.dataset.boot === 'on') start()
