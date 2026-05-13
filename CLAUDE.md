# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

Plain HTML + CSS static site — no build step, no JavaScript framework, no package manager. Files are served as-is.

**Deployment:** Deno Deploy via GitHub Actions (`.github/workflows/deno.yml`). Pushing to `main` triggers an automatic deploy using `deno/deployctl` with `file_server.ts` as the entrypoint.

To preview locally, any static file server works:
```bash
npx serve .          # or
python3 -m http.server
```

## File structure

| File | Purpose |
|---|---|
| `index.html` | Home page (intro, companies, work grid) |
| `about-me.html` | About page (namecard, gallery) |
| `blockpulse.html`, `check-and-smile.html`, `my-telenet.html` | Case study pages |
| `visual-design-showcase.html` | Visual design work page |
| `css/style.css` | Single shared stylesheet for all pages |
| `css/fonts/` | Self-hosted RNS Physis (woff2, 5 weights) |
| `assets/` | Images grouped by page/section |
| `files/nb_resume.pdf` | Resume download |

## CSS architecture

All pages share one stylesheet. Key patterns to understand:

**Modular type scale** — sizes are computed from a single `--factor` variable (1.125–1.25 depending on breakpoint), so `--xxlg = 1rem × factor³`. Never hardcode font sizes; use the scale tokens (`--xxsm` through `--xxxxxxlg`).

**Responsive breakpoints** defined as CSS custom properties, not utility classes:
- Desktop `>1100px`: `--factor: 1.25`, `--viewport-hpadding: 6rem`
- Tablet `≤1100px`: `--factor: 1.2`, `--viewport-hpadding: 4rem`
- Mobile `≤400px`: `--factor: 1.125`, `--viewport-hpadding: 1.5rem`
- Small Mobile `≤320px`: `--viewport-hpadding: 1rem`

**Dark/light mode** via `prefers-color-scheme` — all colors go through CSS variables (`--bg-default`, `--fg-default`, `--fg-accent`, etc.). Never use hardcoded colors except inside `.volt`.

**`.volt` class** — the yellow (#EAFF00 / #001AFF accent) header variant used on `index.html`. It overrides colors locally; keep its rules isolated under the `.volt` block in the stylesheet.

**Page layout** — `<body>` is a stack of full-width `<section>` elements. Every section constrains its children to `max-width: 1000px` via `body > section > * { max-width: 1000px }`. Alternating sections get `--bg-alt` automatically via `:nth-child(2n+3)`.

**Case study pages** use `#article-heading-block` (hero image + tags + title) and `#article-content` (prose column, max-width 720px). Images and videos inside `#article-content` get a border and border-radius automatically.

## Adding a new case study page

Copy an existing case study HTML file. The structure is:
1. `<section id="header">` — shared nav (copy verbatim)
2. `<section id="article">` containing `#article-heading-block` and `#article-content`
3. Link it from `index.html` as an `.article` card with a `.thumbnail` image and `.content` block
