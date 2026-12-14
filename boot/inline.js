// Turns the boot card's source files into the three strings nuxt.config.ts writes into every page:
//   headScript  head.js, run in <head> before anything is drawn
//   bodyScript  card.js, run at the very start of <body>
//   style       card.css
// esbuild (the build tool Nuxt already uses, so nothing extra is installed) joins each script with the parts of
// model.js it uses, wraps it so its names do not leak into the page ("iife": a function that runs at once), and
// minifies it: comments and spaces go, so the strings stay small (the tests keep all three under 12 KB).
// `base` (the site's base path) and `codes` (case page slug to project code) are written into the scripts as fixed
// values (esbuild's `define`), so the card needs no extra file at run time.
import { buildSync, transformSync } from 'esbuild'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const here = (file) => fileURLToPath(new URL(file, import.meta.url))

export function bootHead({ base, codes }) {
  const define = { __BOOT_BASE__: JSON.stringify(base), __BOOT_CODES__: JSON.stringify(codes) }
  const bundle = (entry) =>
    buildSync({
      entryPoints: [here(entry)],
      bundle: true,
      minify: true,
      format: 'iife',
      target: 'es2020',
      write: false,
      define,
    }).outputFiles[0].text.trim()
  const style = transformSync(readFileSync(here('./card.css'), 'utf8'), { loader: 'css', minify: true }).code.trim()
  return { headScript: bundle('./head.js'), bodyScript: bundle('./card.js'), style }
}
