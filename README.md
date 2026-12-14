# Portfolio

Source of the portfolio site: https://kaelipp.github.io

It is a static site with a home page, an About page, and four project pages (three case studies and one WordPress maintenance entry).

## Built with

* [Nuxt](https://nuxt.com/) 4 (Vue 3) generated as a static site
* [Tailwind CSS](https://tailwindcss.com/) through `@nuxtjs/tailwindcss`
* Self-hosted fonts through `@fontsource` (Michroma, IBM Plex Sans, IBM Plex Mono)
* GitHub Pages

## Run it locally

Requires Node.js (version 24 in the deploy workflow).

```
npm install
npm run dev
```

The dev server runs at http://localhost:3000.

To build the static site into `.output/public`:

```
npm run generate
```

## Deploy

A GitHub Actions workflow, `.github/workflows/deploy.yml`, builds and publishes the site on every push to `main`. It can also be started manually from the Actions tab. The build job installs the packages with `npm ci` and runs `npm run generate`. The deploy job publishes `.output/public` to GitHub Pages.

The repository name `kaelipp.github.io` is served at the root of the domain, so no base path is set. A project site served from `/<repository-name>/` takes its base path from the `NUXT_APP_BASE_URL` environment variable at build time.

## Self-check

`scripts/selfcheck.sh` builds the site, serves it on 127.0.0.1, runs [site-health-checker](https://github.com/kaelipp/site-health-checker) on every page, and fails on any high-priority finding. The checker is expected at `../site-health-checker`, or at a path given as the first argument. Its own `.venv` is used when present.

```
bash scripts/selfcheck.sh
```

## Folders

* `app/pages`: home page, About and project pages
* `app/components`: page parts, such as the hero, case bar and contact plate
* `app/data/projects.ts`: the text and facts of each project entry
* `app/assets/css/main.css`: shared styles and motion
* `boot/`: the boot card shown on a browser session's first load, built into each page's HTML (`npm test` runs its tests)
* `scripts/selfcheck.sh`: the self-check described above

## Motion

The header has a "motion on / off" switch that stops the looping and entrance animations. The choice is remembered in the browser, and the site also follows the visitor's reduced-motion setting.

The boot card (the test card shown on a session's first load) never shows when motion is off or when reduced motion is set.
