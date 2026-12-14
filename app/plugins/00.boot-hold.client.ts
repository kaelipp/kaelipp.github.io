// Holds the site's start while the boot card shows (boot/card.js).
//
// A plugin runs once when the site starts in the browser (".client" in the file name: never on the build machine).
// Nuxt waits for every plugin to finish before it starts the page, so while this one waits, no component is set up:
// nothing measures the page, nothing draws, and the entrance's clock (useIntroClock.ts) has not started. The "00."
// at the start of the name makes this plugin run before the others.
//
// window.__boot exists only while the card shows. ready() tells the card the site's script has started (one of the
// things the card waits for before it leaves); `done` is fulfilled when the card has gone and the page's paused
// animations have been released, so the page then starts exactly as on a load without the card.
interface BootHandle {
  ready(): void
  done: Promise<void>
}

export default defineNuxtPlugin(async () => {
  const boot = (window as Window & { __boot?: BootHandle }).__boot
  if (!boot) return
  boot.ready()
  await boot.done
})
