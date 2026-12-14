// Nuxt configuration: the one file that tells Nuxt which modules, styles and settings to use.
import { bootHead } from './boot/inline.js'
import { projects } from './app/data/projects'

// GitHub Pages serves a project site from /<repository-name>/, so the base path comes from an environment variable at
// deploy time. The boot card needs it too (its cookie covers the whole site; it names the page from its address).
const base = process.env.NUXT_APP_BASE_URL || '/'
// Boot card (boot/): the three small pieces written into every page. `codes` maps each case page's slug to its project
// code, for the card's serial ("iot-pentester" -> "03").
const boot = bootHead({
  base,
  codes: Object.fromEntries(projects.filter((p) => p.study).map((p) => [p.slug, p.code])),
})

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: ['@nuxtjs/tailwindcss'],
  css: ['~/assets/css/main.css'],
  app: {
    baseURL: base,
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Portfolio',
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
      // Two scripts, both run before the page is drawn:
      // - boot/head.js in <head>: applies the motion switch (if the visitor switched motion off on an earlier visit,
      //   nothing starts moving first) and decides whether this load shows the boot card.
      // - boot/card.js at the very start of <body> ("bodyOpen"): draws and runs the boot card, if head.js said so.
      script: [{ innerHTML: boot.headScript }, { innerHTML: boot.bodyScript, tagPosition: 'bodyOpen' }],
      // boot/card.css: the card's look, and the pause on the page's animations while it shows.
      style: [{ innerHTML: boot.style }],
    },
  },
})
