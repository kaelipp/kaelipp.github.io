// Nuxt configuration: the one file that tells Nuxt which modules, styles and settings to use.
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: ['@nuxtjs/tailwindcss'],
  css: ['~/assets/css/main.css'],
  // GitHub Pages serves a project site from /<repository-name>/, so the base path comes from an environment variable at deploy time.
  app: {
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Portfolio',
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
      // Motion switch (header): before the page is drawn, mark the page root if the visitor switched motion off on an
      // earlier visit, so nothing starts moving first. "try": reading storage can be blocked; the page then moves as normal.
      script: [
        {
          innerHTML:
            "try{if(localStorage.getItem('motion')==='off')document.documentElement.dataset.motion='off'}catch(e){}",
        },
      ],
    },
  },
})
