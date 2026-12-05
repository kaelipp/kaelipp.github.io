// Measures the home hero for the colour-band layers (HeroBandsBlue.vue, HeroBandsWhite.vue).
// Give it the layer's own root element; the layer sits directly inside the hero <section>, and every number is
// measured from the hero's top-left corner, in pixels. The parts it measures carry a `data-hero` mark in index.vue.
//
// Text edges come from a Range: a Range covers the text itself, and getClientRects() gives one box per line of
// letters, so "right edge" means where the letters end, not where the (often much wider) paragraph box ends.
//
// Measured again whenever something it depends on changes size (ResizeObserver on the layer, the card list and each
// card; a card opening changes its height), and once more when the web fonts have loaded, since the fallback font
// has different letter widths. The result is null while the layer is hidden (under 1280 px wide, `hidden xl:block`).
import type { Box, HeroLayout } from '~/utils/hero-geometry'

export function useHeroLayout(root: Ref<HTMLElement | null>) {
  const layout = ref<HeroLayout | null>(null)

  function measure() {
    const layer = root.value
    const hero = layer?.parentElement
    if (!layer || !hero || layer.offsetWidth === 0) {
      layout.value = null
      return
    }
    const origin = hero.getBoundingClientRect()
    const find = (name: string) => hero.querySelector<HTMLElement>(`[data-hero="${name}"]`)
    // The letters of an element: the right-most and lowest edge of its text lines, from the hero's corner.
    const letters = (el: HTMLElement | null) => {
      if (!el) return { right: 0, bottom: 0 }
      const range = document.createRange()
      range.selectNodeContents(el)
      const rects = [...range.getClientRects()].filter((r) => r.width > 0)
      return {
        right: Math.max(...rects.map((r) => r.right)) - origin.left,
        bottom: Math.max(...rects.map((r) => r.bottom)) - origin.top,
      }
    }
    const box = (el: Element): Box => {
      const r = el.getBoundingClientRect()
      return { top: r.top - origin.top, bottom: r.bottom - origin.top, left: r.left - origin.left, right: r.right - origin.left }
    }

    const role = letters(find('role'))
    const h1 = letters(find('headline'))
    const micro = letters(find('micro'))
    const list = find('cards')
    const cards = list ? [...list.querySelectorAll('article')].map(box) : []
    const fit = find('plate-fit')
    const plate = find('plate')
    const plateShown = fit && plate && getComputedStyle(fit).visibility !== 'hidden'
    // The globe's callout sits outside the hero (with the globe, index.vue), so it is found in the whole page.
    const callout = document.querySelector('[data-hero="callout"]')
    const calloutShown = callout && callout.getClientRects().length > 0

    layout.value = {
      w: origin.width,
      h: origin.height,
      roleRight: role.right,
      h1Right: h1.right,
      h1Bottom: h1.bottom,
      microRight: micro.right,
      microBottom: micro.bottom,
      cards: {
        left: cards[0]?.left ?? 0,
        bottom: list ? box(list).bottom : 0,
        mids: cards.map((c) => (c.top + c.bottom) / 2),
        gap23: cards.length > 2 ? (cards[1]!.bottom + cards[2]!.top) / 2 : 0,
      },
      plate: plateShown ? box(plate) : null,
      callout: calloutShown ? box(callout) : null,
    }
  }

  let observer: ResizeObserver | null = null
  onMounted(() => {
    observer = new ResizeObserver(() => measure())
    const hero = root.value?.parentElement
    if (root.value) observer.observe(root.value)
    const list = hero?.querySelector('[data-hero="cards"]')
    if (list) {
      observer.observe(list)
      list.querySelectorAll('article').forEach((a) => observer!.observe(a))
    }
    measure()
    document.fonts?.ready.then(measure)
  })
  onBeforeUnmount(() => observer?.disconnect())

  return layout
}
