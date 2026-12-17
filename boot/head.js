// Runs in the page's <head>, before anything is drawn (nuxt.config.ts writes it in, bundled by inline.js).
// Two jobs:
// 1. Choices kept from an earlier visit, marked on the page root so the first paint already follows them:
//    - motion switch (header): motion off, so nothing starts moving first;
//    - drawing view (case pages): 2D, so a visitor who chose it never sees the 3D drawing first. No mark means 3D.
// 2. Boot card: decide whether this load shows it (rules in model.js, shouldBoot) and, if so, mark the page root with
//    data-boot="on". card.css pauses the page's animations under that mark and card.js draws the card.
// The "booted" cookie is written on every load, whether or not the card shows. It is a session cookie (no end date):
// every tab shares it and the browser clears it when it closes, so the card shows once per sitting. It holds only `1`.
// Reading it back tells whether cookies are allowed; without them the card would show on every load, so it does not
// show at all.
// `document`, `localStorage` and `matchMedia` are used as plain names (not window.document ...), so the tests
// (inline.test.js) can run this script with stand-ins for them.
// "try": storage and cookies can be blocked; the page then loads as it does without the card.
import { hasBootCookie, shouldBoot } from './model.js'

const root = document.documentElement

try {
  if (localStorage.getItem('motion') === 'off') root.dataset.motion = 'off'
  if (localStorage.getItem('view') === '2d') root.dataset.view = '2d'
} catch (e) {}

try {
  const hadCookie = hasBootCookie(document.cookie)
  // __BOOT_BASE__ is the site's base path ("/" or "/<repository>/"), written in when the site is built.
  document.cookie = `booted=1; path=${__BOOT_BASE__}; SameSite=Lax`
  const show = shouldBoot({
    hadCookie,
    cookieStored: hasBootCookie(document.cookie),
    motionOff: root.dataset.motion === 'off',
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    hidden: document.visibilityState === 'hidden',
  })
  if (show) root.dataset.boot = 'on'
} catch (e) {}
