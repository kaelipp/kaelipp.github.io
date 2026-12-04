// true when the visitor has not asked for reduced motion (an operating-system setting the browser passes on).
// It starts as false, during the site build and until the page is on screen, so nothing moves before the browser
// has been asked; it also follows the setting if the visitor changes it while the page is open.
export function useMotionOk() {
  const ok = ref(false)
  let query: MediaQueryList | null = null
  const update = () => {
    ok.value = !!query?.matches
  }
  onMounted(() => {
    query = window.matchMedia('(prefers-reduced-motion: no-preference)')
    query.addEventListener('change', update)
    update()
  })
  onBeforeUnmount(() => query?.removeEventListener('change', update))
  return ok
}
