# Design notes

Status: visual direction decided by the user (mockups reviewed 2026-11-30). Entries marked "call" are assistant decisions, open to change.

## Direction
Flat-vector interface graphics in the style of late-90s and 2000s game UI sheets, taken from the user's reference board. The grammar is borrowed; no logos, characters, or artwork from the reference games are reused or imitated.

Chosen reference pins: a multilingual arcology interface sheet (pale blue ground, dark navy section, pink and mint status colors), a white, orange, and charcoal abstract shard composition, and an anti-grav racing team sheet (sky blue and white with diagonal stripes, dot grids, corner brackets, loading bar).

## Layout
- Light hero (sky blue and white), dark projects section (navy), joined by a diagonal cut.
- Asymmetric, with large empty areas and clustered detail; strict grid underneath.
- Dense decorative micro-text around the hero (user request: "more filler text").

## Palette
| Role | Value |
|---|---|
| Hero ground | sky blue `#66B1E0` |
| Light surface | white `#FFFFFF` |
| Ink / text | navy `#10243D` |
| Chip tint | pale blue `#B9DDF4` |
| Accent (replaces yellow, user decision) | orange `#FF7A2F` |
| Dark section ground | `#14233A` |
| Status accents (dark section only) | pink `#F0285F`, mint `#6FF0C8` |

Route lines in the dark section use mint, orange, and pink (the earlier yellow lines are replaced with orange).

## Typography (call)
- Headlines: Archivo, expanded width axis (free, Google Fonts).
- Body: IBM Plex Sans.
- Labels, codes, micro-text: IBM Plex Mono.
- Body text 16px or larger; micro-text 11px minimum.

## Motifs
Diagonal stripe pair (accent plus white), corner brackets, dot grid, label chips with short codes (01, 02, 03), a status bar, route lines linking project nodes, a row of small squares.

## Rules
- Decorative micro-text is `aria-hidden`, states no facts, and shows no location (the mockup coordinates were a placeholder and are dropped).
- Headline on sky blue is navy, not white: white on `#66B1E0` is about 2.4:1 contrast and fails; navy is about 6.7:1. White is used only on navy or on the darkest surfaces. (Ruling from contrast check.)
- Orange chips carry navy text (about 6:1).
- Respect `prefers-reduced-motion`; motion limited to the status bar and hover states.
- No stock icon sets, no gradients, no glass effects, no emoji, no untouched default Tailwind palette, no centered-everything layout.
- Public copy follows the unslop rules: concrete facts only, no slogans, no invented numbers.
- Name on public pages: placeholder `YOUR NAME` in one config location; the user types the real name once at the end.
