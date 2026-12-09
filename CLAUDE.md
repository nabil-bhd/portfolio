# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

Plain HTML + CSS static site — no build step, no JavaScript framework, no package manager. Files are served as-is.

**Deployment:** GitHub Pages, serving the root of the `main` branch at https://nabilbenhadi.com (set by the `CNAME` file). Pushing to `main` publishes automatically. `.nojekyll` turns off GitHub's Jekyll processing so files are served as-is. (Deno Deploy Classic was used until it was sunset.)

To preview locally, any static file server works:
```bash
python3 -m http.server   # or
npx serve .
```

## Site shape

As of the v2 redesign this is a **single-page portfolio** (`index.html`). All outbound links (resume, socials, companies) open in a new tab / externally. There is no internal navigation between pages.

The page is one art-directed light theme: off-white canvas (`#f7f7f7`), black ink, and a large volt-yellow (`#f8ff2a`) circle behind the availability block. Structure top to bottom: header (logo + name) → main section (serif hero + lede on the left, availability block with link list on the right) → dashed separator → Journey timeline (grid of roles) → black footer.

## File structure

| File | Purpose |
|---|---|
| `index.html` | The entire site (single page) |
| `css/style.css` | Stylesheet for `index.html` |
| `css/fonts/` | Self-hosted fonts (see Fonts below) |
| `assets/` | Images, favicon |
| `files/nb_resume.pdf` | Resume download |
| `archive/` | The previous multi-page site (home, about, case studies), kept for reference. Has its own `archive/css/` snapshot so it renders independently of the current stylesheet. Not linked from `index.html`. |

## Fonts

The redesign uses two commercial **trial** typefaces, self-hosted from `css/fonts/`:

- **Serrif Compressed** — serif display, used for the hero, name, section titles, and block-links. Weights: Light (300, incl. italic) and Regular (400). Files: `SerrifCompressed-Light.otf`, `SerrifCompressed-LightItalic.otf`, `SerrifCompressed-Regular.otf`.
- **Aeonik Fono** — monospace, used for the eyebrow, Journey meta lines, and footer. File: `AeonikFono-Regular.otf`.

These are trial fonts pending license validation; if the `.otf` files are absent the `@font-face` stacks fall back to system serif / monospace. Reference them via the `--serif` / `--mono` custom properties, never by raw family name.

## CSS architecture

Single stylesheet, organized by section (Fonts → Reset → Tokens → Base → Page shell → components → Responsive).

**Design tokens** live in `:root` — palette (`--bg`, `--ink`, `--ink-muted`, `--volt`), type families (`--serif`, `--mono`), a fluid type scale built with `clamp()` (`--t-hero`, `--t-lede`, `--t-name`, `--t-title`, `--t-link`, `--t-meta`), and layout values (`--content-max`, `--gap-section`, `--pad-h`, `--pad-v`). Use the tokens; don't hardcode colors, font sizes, or family names.

**Layout** — `.page` (full-bleed padded canvas, `overflow: clip` to crop the volt circle) wraps a centered `.container` (max-width `--content-max`) that stacks the sections with `--gap-section`. The footer is full-width and sits outside `.page`.

**Volt circle** — `.circle` is an oversized absolutely-positioned disc inside `.availability`; it bleeds left behind the hero and is clipped by `.page`. `.intro` and `.avail-content` use `position: relative; z-index: 1` so text always paints above it.

**`.block-link`** — the dashed-underline link used for socials and Journey entries. A `::before` volt rectangle wipes in from the left on `:hover`/`:focus-visible`; a `::after` renders the `↗` arrow. It's the one reusable interactive component.

**Responsive** — desktop is the default; `max-width: 1100px` drops Journey to 2 columns, `860px` stacks the main section (circle becomes a contained backdrop), `560px` goes single-column.

## Outstanding TODOs (search `TODO` in index.html)

- Company links in the Journey section are `href="#"` placeholders — fill in real URLs.
- The WhatsApp link is a placeholder — needs a real `https://wa.me/<number>` URL.
