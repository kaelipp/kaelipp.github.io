// The case drawings' view: 3D (isometric) or 2D (flat), chosen with the view switch in the drawing panel
// (ViewSwitch.vue). 3D is the default.
// It works like the motion switch (useMotionOk.ts): the choice is saved in this browser (localStorage, key "view"); a
// small script in the page's head (boot/head.js) reads it before the page is drawn and marks the page root,
// <html data-view="2d">, so a visitor who chose 2D never sees the 3D drawing first. No mark means 3D. The stylesheet
// shows the drawing for the mark (main.css, "Case drawings"), and the drawing panel animates the change
// (CasePanel.vue, utils/view-swap.ts).

export type DrawingView = '3d' | '2d'

// The view, one value shared by every component that asks (useState). It starts as 3D while the site is built.
const viewState = () => useState<DrawingView>('view', () => '3d')

// For components: the shared value, which copies the page root's mark (the saved choice) once the page is on screen.
export function useView() {
  const view = viewState()
  onMounted(() => {
    view.value = document.documentElement.dataset.view === '2d' ? '2d' : '3d'
  })
  return view
}

// Called by the view switch with the view the visitor picked: remembers the choice, marks the page root, and tells
// every component (through the shared value).
export function setView(v: DrawingView) {
  if (v === '2d') document.documentElement.dataset.view = '2d'
  else delete document.documentElement.dataset.view
  viewState().value = v
  try {
    localStorage.setItem('view', v)
  } catch {
    // Storage can be blocked (private windows, strict settings); the switch still works for this visit.
  }
}
