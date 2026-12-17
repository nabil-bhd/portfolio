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

v4 "light cards" (Figma Portfolio-v2, node 168-69678): a 1600px-wide column of rounded cards on white, with volt-yellow (`#f8ff2a`) "Get in touch" blocks. Light only for now (the design has no dark version).

- **Home (`index.html`)**: intro (logo, name, headline, Y Combinator / Product Hunt line) beside a volt "Selectively available / Get in touch" block → client logo strip (slow endless scroll) → "Selected work" head → big cards (Matys, Pancake) and small cards (evnt, Telenet, Horizon TV) → "Logo Gallery" grid (15 logos, each linking to its page in `logos/`) → an empty spacer row → "Think I can help?—" + volt "Get in touch" → legal footer.
- **Project pages (`work/<slug>.html`)** (Figma 172-76385): breadcrumb (logo, Nabil Benhadi / Work / project) → title row (name · roles + recognition lines · volt "Visit" block when there's a website) → gallery cards (full width, each at its image's own proportions) → previous / next (arrow + name; cycle through the home page's five projects; Logofolio, Virgin Media, Blockpulse, AXA and Proximus pages still exist but aren't linked from home and cycle among themselves) → spacer row → same sign-off and footer as home. Project descriptions are not shown (the design has none); they're used as the page's meta description.

Outbound links open in a new tab.

## File structure

| File | Purpose |
|---|---|
| `index.html` | Home page |
| `work/*.html` | One page per project (matys, pancake, evnt, horizon-tv, logofolio, telenet, virgin-media, blockpulse, axa, proximus). All share one structure; the comment at the top of each lists what to change when copying one for a new project. Pages without real content yet show placeholder text marked `TODO` |
| `logos/*.html` | One page per Logo Gallery tile, built like the project pages: breadcrumb "Nabil Benhadi / Logo Gallery / name", "Logo Design", the logo large in one card (more images marked `TODO`), previous / next through the gallery's order |
| `css/style.css` | The one stylesheet (home + project pages) |
| `js/touch.js` | "Get in touch" hover on every page (Figma 170-73415): a dark circle grows from the cursor; the block's content is copied into a white-on-dark `.ink-fill` layer that the circle reveals |
| `js/view.js` | Home page: over project cards and logo tiles, the mouse cursor becomes a trailing "View" circle (white on the dark Horizon TV card) |
| `css/fonts/` | Self-hosted fonts (see Fonts below) |
| `assets/home/` | Work card screenshots, exported from Figma (the screenshot part of each card only; text is HTML) |
| `assets/clients/` | Client logo strip SVGs |
| `assets/logos/` | Logo grid (SVG, or PNG where the design uses an image) |
| `assets/badges/` | Y Combinator and Product Hunt icons |
| `assets/work/` | Black project logos used on project pages without a hero image |
| `assets/projects/<project>/` | Project page images (hero + gallery). Blockpulse, Telenet and Logofolio reuse the archived images in `assets/case-studies/` and `assets/showcase/` |
| `files/nb_resume.pdf` | Resume download |
| `archive/` | The previous multi-page site (home, about, case studies), kept for reference. Has its own `archive/css/` snapshot so it renders independently of the current stylesheet. Not linked from `index.html`. |

Left over from v3 and no longer loaded: `js/fill.js` (square-fill hover) and `assets/work/hover/` (hover backgrounds).

## Fonts

Self-hosted from `css/fonts/`, referenced only via `--serif`, `--sans`, `--mono`:

- **Serrif Compressed** (trial) — display: headline, section titles, volt blocks. Light Italic is also used where the design asks for Regular Italic.
- **Fira Sans Condensed** (open source: Regular, Medium, Bold) — all running text, tags and recognition lines.
- **Aeonik Fono** (trial) — the legal footer and small labels.

Trial fonts are pending license validation; missing files fall back to system fonts.

## CSS architecture

Single stylesheet: Fonts → Reset → Tokens → Base → Page column → Cards → home sections → footer → project pages → desktop / mobile.

**Tokens** in `:root`: palette (`--bg`, `--ink`, `--card`, `--card-line`, `--volt`), families, a fluid `clamp()` type scale (`--t-hero` … `--t-meta`) and layout (`--gap` and `--pad`, 64px at full width; `--radius` card corners; `--radius-volt`). Use the tokens. In browsers that support `corner-shape`, every corner is a `superellipse(1.5)` and `--corner` scales all radii by 1.3 so they look as large as the design's round ones; other browsers keep plain round corners. The card screenshots have the design's round corner baked in, so `img.shot` is rounded a little more (`--shot-r`) to hide it.

**Column** — `.frame` (a size container, max 1600px) holds `main.page`, a column of blocks `--gap` apart. Inside, `cqw` is a share of the column's width (1cqw = 16px at full width), so design measurements convert as px ÷ 16. Work cards and logo tiles are containers themselves: positions inside them are in cqw of the card (inline `--shot-x`, `--text-x` … on the big cards, `--w` on logo tiles = the logo's width on the design's 490px tile).

**Work** — `.work` is a 3-column grid; `.big` cards span the row. Hover: the card border stays the same; the screenshot (or a gallery logo) grows to 110%, the project details drift 12px away from the screenshot along the card's long axis (sideways on big landscape cards, set by `--drift`; down on small portrait ones), and the cursor becomes the "View" circle (`js/view.js`). The volt "Get in touch" blocks fill dark from the cursor (`js/touch.js`) and their arrow slides right.

**Project pages** — `.crumbs`, `.p-intro` (`h1`, `.p-roles`, `.visit`), `.p-gallery` of `.p-media` cards (`.logo-media` / `.placeholder` until real images exist), `.p-navs`, `.spacer`. The Visit block and the previous / next links get the same hover as "Get in touch": the dark circle and the 127px growth (the previous link grows to the right, the others to the left). Video cells are silent WebM loops with a `poster` still; pages with video include a short script that stops them when the visitor prefers reduced motion. Paths in `work/` are relative (`../css/style.css`).

**Responsive** — below 900px everything stacks; big cards put the screenshot above the logo and text; the logo grid becomes two columns; previous/next stay side by side. Reduced motion stops the client strip (it becomes scrollable).

## Outstanding TODOs (search `TODO` in `work/`)

- Pancake, evnt, Horizon TV, Virgin Media Ireland, AXA and Proximus have placeholder descriptions; Horizon TV, Virgin Media Ireland, AXA and Proximus also have placeholder gallery frames and logo heroes.
