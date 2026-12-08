---
name: kinetic-slash-design
description: Build and customize websites using the Kinetic / Slash gallery-editorial design system — pairing Bricolage Grotesque, italic Instrument Serif, and DM Sans typography with hairline Swiss grids, 21 light/dark textured palettes, pure-CSS scroll choreography, directional clip-path ink-wipe curtains, an optional R2-sequence GravityField physics canvas, and dialable Flair Levels (0–3). Use when designing, building, or restyling a portfolio, editorial site, landing page, documentation hub, or studio web app in this visual language, or when tuning its flair, graphics, palettes, typography, or motion.
---

# Kinetic / Slash Design System

**Kinetic / Slash** is a crisp gallery-editorial web design system built on pure native CSS and minimal vanilla JS. It pairs high-contrast dual-voice typography (`Bricolage Grotesque` + italic `Instrument Serif` + `DM Sans`) and architectural hairline rules with a 21-palette light/dark textured theme engine, tonal feature chapters, directional `clip-path` ink-wipe curtains, pure-CSS `scroll()`/`view()` choreography, and an optional full-bleed interactive starfield physics canvas.

Every surface, texture, animation, and graphic layer is **independently dialable** so you can build anything from a flat, zero-JS Swiss publication to a richly textured, interactive editorial studio.

## Step 1: Choose the Customization & Flair Profile

Before writing code, select a **Flair Level (0–3)** matching the brief (or confirm with the user if unspecified). Default to **Level 2 (Kinetic Editorial)** when the user asks for the full feel without specifying restraint.

| Axis | Level 0: Pure Swiss Editorial | Level 1: Tactile Print | Level 2: Kinetic Editorial (Default) | Level 3: Full Expressive Studio |
| --- | --- | --- | --- | --- |
| **Palettes** | 1 fixed light/dark pair (`midnight-cobalt` or custom accent) | 1–6 curated palettes | Default + Light/Dark/System pill | Full 21-palette switcher + live preview |
| **Surface Texture** | `--ks-texture-scale: 0` (flat) | `--ks-texture-scale: 0.45` | `--ks-texture-scale: 1` | `--ks-texture-scale: 1.25` |
| **Aurora Wash** | `--ks-aurora-scale: 0` | `--ks-aurora-scale: 0.5` | `--ks-aurora-scale: 1` | `--ks-aurora-scale: 1` + cursor spotlight |
| **Motion** | `data-ks-motion="none"` | `data-ks-motion="reduced"` | Full CSS scroll/view + ink-wipe | Full kinetic + magnetic nav + View Transitions |
| **Hero Focal Visual** | Typography + hairline rules only | Subtle wash or static SVG | Subtle `GravityField` (`starCount: 48`, `intensity: 0.7`) or full `82` | Full 82-star `GravityField` + pointer gravity + click shockwaves |
| **JS Footprint** | Zero JS (or theme toggle only) | `theme-bootstrap.js` only | `theme-bootstrap.js` + `ink-wipe.js` + optional `gravity-field.js` | All modules + `Cmd+K` palette + modals |

See [references/customization-dials.md](references/customization-dials.md) for custom accent overrides, brand monogram parameterization, hero graphic alternatives (portrait/SVG/pure-type), palette subsetting, and explicit anti-patterns.

## Step 2: Drop-In Setup (Framework-Agnostic)

All starter files in `assets/` are plain CSS and dependency-free ES modules usable in Astro, React, Next.js, SvelteKit, Remix, Vue, or static HTML.

1. **Load fonts in `<head>`** (preconnect + Google Fonts):
   ```html
   <link rel="preconnect" href="https://fonts.googleapis.com" />
   <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
   <link
     rel="stylesheet"
     href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=Instrument+Serif:ital@0;1&display=swap"
   />
   ```
2. **Prevent theme/palette flash (FOUC)** by placing the inline bootstrap script from `buildInlineThemeBootstrapScript()` in [assets/theme-bootstrap.js](assets/theme-bootstrap.js) in `<head>` **before** stylesheets, and emit SSR defaults on `<html>`:
   ```html
   <html lang="en" data-palette="cedar-smoke" data-default-palette="cedar-smoke">
   ```
3. **Import stylesheets in exact cascade order**:
   1. [assets/tokens.css](assets/tokens.css) — Base Light/Dark tokens, Houdini `@property`, font stacks, easing curves, `--ks-texture-scale`, `--ks-aurora-scale`
   2. [assets/palettes.css](assets/palettes.css) — 20 textured palettes + shared semantic mappings *(skip at Level 0 if using baseline only)*
   3. [assets/kinetic.css](assets/kinetic.css) — View Transitions, pure-CSS `scroll()`/`view()` timelines, ink-wipe curtains, `data-ks-motion` + `prefers-reduced-motion`
   4. Your site's `layout.css` built from [references/layout-and-components.md](references/layout-and-components.md)
4. **Hydrate only the JS interactions your Flair Level needs**:
   ```js
   import { installAppearancePersistence } from "./assets/theme-bootstrap.js";
   import { mountKineticInteractions } from "./assets/ink-wipe.js";
   import { mountGravityField } from "./assets/gravity-field.js";

   const stopTheme = installAppearancePersistence({ storagePrefix: "mysite" });
   const stopKinetic = mountKineticInteractions({
     directionalWipe: true,
     magneticNav: true,   // set false for Level <= 2 restraint
     spotlight: true,
   });
   const canvas = document.querySelector(".gravity-canvas");
   const stopGravity = canvas
     ? mountGravityField(canvas, { starCount: 82, enableShockwaves: true, intensity: 1 })
     : () => {};
   ```

## Step 3: Non-Negotiable Quality Floor

Keep these invariants intact at every Flair Level:

- **Unboxed atmospheric visuals:** Background washes, textures, and `GravityField` sit full-bleed behind typography with soft radial edge masks — never trapped inside bordered boxes.
- **Tonal chapters in Light mode:** Feature bands (`dark-chapter`, footer) use soft tinted paper (`--dark-bg: var(--p-chapter)`) in Light mode and deep tones only in Dark mode, preserving visual cohesion across all 21 palettes.
- **Native CSS before JS:** Use `animation-timeline: scroll()` / `view()`, CSS `clip-path`, `grid-template-rows: 0fr -> 1fr`, `interpolate-size: allow-keywords`, and native `<dialog>` instead of JS animation libraries.
- **Strict accessibility:** WCAG AA contrast in both light and dark modes; `>= 44×44px` tap targets (using invisible `::after { inset: -3px }` hit-target expansion on compact desktop icon pills); visible `2.5px solid var(--cobalt)` `:focus-visible` rings; `inert` on closed drawers/accordions; full `prefers-reduced-motion: reduce` static fallbacks.
- **Typography discipline:** Display (`Bricolage Grotesque` 700–800, tight negative tracking `-0.04em`) paired with italic serif accent phrases (`Instrument Serif`, `var(--cobalt)`), readable `<= 68ch` prose (`DM Sans`), OS monospace + `tabular-nums` reserved strictly for dates, counts, keycaps, code, and metadata.
- **Zero horizontal overflow down to `375px`:** Use `overflow-x: clip` (preserving `position: sticky`), `minmax(0, ...)` grid tracks, and fluid `clamp()` sizing.
- **Zero visual clichés:** Avoid fake terminal frames, retro OS chrome, SaaS card walls with generic drop shadows, or decorative accent words scattered through headlines.

## Reference Guides & Starter Assets

Read only the references relevant to the task at hand:

- **[references/customization-dials.md](references/customization-dials.md)** — Flair Levels 0–3 recipes, hero graphic alternatives, palette subsetting & custom brand accents, Open-Slash monogram parameterization, density tuning, and anti-patterns.
- **[references/tokens-and-typography.md](references/tokens-and-typography.md)** — Complete CSS variable dictionary, fluid `clamp()` typography scale, radii, elevation shadows, container measures, spacing rhythm, and `z-index` stack.
- **[references/palettes-and-theming.md](references/palettes-and-theming.md)** — All 21 palettes (stops, light/dark tokens, CSS/SVG textures), `data-*` attribute contract, zero-FOUC bootstrap, SPA/bfcache persistence, and ThemeSwitcher UI.
- **[references/layout-and-components.md](references/layout-and-components.md)** — 1440px grid, Open-Slash mark geometry, sticky header, push-down mobile drawer, hero + identity strip, editorial ledger rows, card grid, long-form prose + TOC + lightbox + callouts, tonal chapter, expandable timeline, status beacons, footer, `Cmd+K` modal, contact dialog, iconography, and all responsive breakpoints.
- **[references/motion-and-canvas.md](references/motion-and-canvas.md)** — Easing/spring curves, View Transitions, scroll/view timelines, Houdini aurora, directional ink-wipe curtains, and the complete `GravityField` physics/rendering spec.
- **[assets/](assets/)** — Drop-in sanitized `tokens.css`, `palettes.css`, `kinetic.css`, `theme-bootstrap.js`, `gravity-field.js`, and `ink-wipe.js`.

## Attribution

The 20 textured gradient color palettes (`01` `indigo-hour` through `20` `red-horizon`) are adapted from **Damir Sokolovsky** (`@heydamir`), ["20 textured gradients for your next project"](https://x.com/heydamir/status/2127852614994075657).
