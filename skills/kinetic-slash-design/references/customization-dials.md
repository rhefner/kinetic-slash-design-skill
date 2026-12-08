# Customization Dials & Adaptation Guide

Kinetic / Slash is engineered so **every expressive layer is independently dialable** — from a flat, zero-JS Swiss publication to a richly textured, interactive studio site. Select a Flair Level first, then tune individual axes (hero focal graphic, palette subset or custom accent, surface texture, aurora wash, motion choreography, brand monogram, and typographic density) without breaking the system's accessibility or layout invariants.

---

## 1. Flair Levels 0–3: Complete Recipes

### Level 0 — Pure Swiss Editorial

Maximum restraint. Pure typographic hierarchy, hairline rules, light/dark polarity, zero textures, zero aurora, zero motion.

- **HTML root attributes:**
  ```html
  <html lang="en" data-ks-motion="none">
  ```
- **CSS variable overrides** (in your site stylesheet, after `tokens.css`):
  ```css
  :root {
    --ks-texture-scale: 0;
    --ks-aurora-scale: 0;
  }
  ```
- **Stylesheets to include (in order):**
  1. `assets/tokens.css`
  2. `assets/kinetic.css` *(optional — only needed if keeping `[data-ks-motion="none"]` rules or instant ink-wipes; can be omitted entirely if zero animations exist in your layout CSS)*
  3. Your `layout.css`
- **JS modules to include:**
  - **Zero JS** if OS `prefers-color-scheme` is sufficient (`tokens.css` includes a `@media (prefers-color-scheme: dark)` fallback for `midnight-cobalt`).
  - Or **theme toggle only**: inline `buildInlineThemeBootstrapScript({ storagePrefix: "acme", defaultPalette: "midnight-cobalt", allowedPalettes: ["midnight-cobalt"] })` in `<head>` + `installAppearancePersistence({ storagePrefix: "acme" })` + `applyTheme()`.
- **What to omit:** `assets/palettes.css`, `assets/gravity-field.js`, `assets/ink-wipe.js`, `.scroll-thread`, `.gravity-backdrop`, `.lab-aurora`, palette popover, command palette.
- **Hero visual:** Mode D (pure typography + hairline identity strip).

---

### Level 1 — Tactile Print

Editorial warmth and subtle paper/print surface texture with restrained motion and zero canvas physics. Ideal for essays, journals, documentation hubs, and studios that prefer calm authority.

- **HTML root attributes:**
  ```html
  <html
    lang="en"
    data-palette="cedar-smoke"
    data-default-palette="cedar-smoke"
    data-ks-motion="reduced"
  >
  ```
- **CSS variable overrides:**
  ```css
  :root {
    --ks-texture-scale: 0.45;
    --ks-aurora-scale: 0.5;
  }
  ```
- **Stylesheets to include (in order):**
  1. `assets/tokens.css`
  2. `assets/palettes.css` *(or only your locked/subsetted palette blocks)*
  3. `assets/kinetic.css` *(`data-ks-motion="reduced"` disables scroll parallax, chapter viewport scaling, and row glide while halving View Transition durations to `0.14s`/`0.18s` and keeping subtle ink-wipes)*
  4. Your `layout.css`
- **JS modules & options:**
  ```js
  import { installAppearancePersistence } from "./assets/theme-bootstrap.js";
  import { mountKineticInteractions } from "./assets/ink-wipe.js"; // optional

  installAppearancePersistence({ storagePrefix: "acme" });

  // Optional: keep directional ink-wipes and accessible accordions, disable pointer gimmicks
  mountKineticInteractions({
    directionalWipe: true,
    magneticNav: false,
    spotlight: false,
    accordion: true,
  });
  ```
  Inline `<head>` bootstrap with either a single locked palette or a 3–6 palette curated subset via `allowedPalettes`.
- **What to omit:** `assets/gravity-field.js`, `.gravity-backdrop`, magnetic nav pull, cursor spotlight tracking, 21-palette popover (unless offering a small curated subset).
- **Hero visual:** Mode C (static architectural SVG) or Mode D (subtle `--hero-wash` + `0.45×` texture mask).

---

### Level 2 — Kinetic Editorial *(Balanced Default)*

Full Kinetic / Slash character: pure-CSS `scroll()`/`view()` choreography, directional `clip-path` ink-wipe curtains, full surface texture and aurora drift, Light/Dark/System pill, and either a calm ambient or full interactive constellation hero.

- **HTML root attributes:**
  ```html
  <html lang="en" data-palette="cedar-smoke" data-default-palette="cedar-smoke">
  ```
  *(Omit `data-ks-motion` so full scroll timelines run while `prefers-reduced-motion: reduce` remains automatically honored.)*
- **CSS variable overrides:**
  ```css
  :root {
    --ks-texture-scale: 1;
    --ks-aurora-scale: 1;
  }
  ```
- **Stylesheets to include (in order):**
  1. `assets/tokens.css`
  2. `assets/palettes.css`
  3. `assets/kinetic.css`
  4. Your `layout.css`
- **JS modules & options:**
  ```js
  import { installAppearancePersistence } from "./assets/theme-bootstrap.js";
  import { mountKineticInteractions } from "./assets/ink-wipe.js";
  import { mountGravityField } from "./assets/gravity-field.js";

  installAppearancePersistence({ storagePrefix: "acme" });

  mountKineticInteractions({
    directionalWipe: true,
    magneticNav: false, // keep desktop nav calm at Level 2
    spotlight: true,
    accordion: true,
  });

  const canvas = document.querySelector(".gravity-canvas");
  if (canvas) {
    mountGravityField(canvas, {
      starCount: 48,        // or 82 for full density
      enablePointer: true,
      enableShockwaves: false, // set true if interactive clicks are desired
      intensity: 0.7,       // or 1 for full brightness
    });
  }
  ```
- **What to omit:** Magnetic nav pull, 21-palette live-preview popover (optional at Level 2), `Cmd+K` modal (optional).
- **Hero visual:** Mode B (calm ambient `GravityField`) or Mode A (interactive `GravityField`).

---

### Level 3 — Full Expressive Studio

Every system capability enabled: all 21 textured palettes with hover/focus live preview, full 82-star `GravityField` with pointer gravity well and click shockwaves, cursor aurora spotlight, magnetic navigation pull, View Transitions, and `Cmd+K` command palette.

- **HTML root attributes:**
  ```html
  <html lang="en" data-palette="cedar-smoke" data-default-palette="cedar-smoke">
  ```
- **CSS variable overrides:**
  ```css
  :root {
    --ks-texture-scale: 1.25; /* 1 to 1.35 for pronounced tactile print grain */
    --ks-aurora-scale: 1;
  }
  ```
- **Stylesheets to include (in order):**
  1. `assets/tokens.css`
  2. `assets/palettes.css`
  3. `assets/kinetic.css`
  4. Your `layout.css`
- **JS modules & options:**
  ```js
  import {
    installAppearancePersistence,
    setPreviewPalette,
  } from "./assets/theme-bootstrap.js";
  import { mountKineticInteractions } from "./assets/ink-wipe.js";
  import { mountGravityField } from "./assets/gravity-field.js";

  installAppearancePersistence({ storagePrefix: "acme" });

  mountKineticInteractions({
    directionalWipe: true,
    magneticNav: true,
    magneticStrength: { x: 6, y: 4 },
    spotlight: true,
    accordion: true,
  });

  const canvas = document.querySelector(".gravity-canvas");
  if (canvas) {
    mountGravityField(canvas, {
      starCount: 82,
      enablePointer: true,
      enableShockwaves: true,
      intensity: 1,
    });
  }
  ```
- **Also wire:** Desktop 3-column palette popover + mobile drawer accordion calling `setPreviewPalette(id)` on hover/focus and `applyPalette(id)` on select, plus native `<dialog>` `Cmd+K` command palette and contact modal.
- **Hero visual:** Mode A (full interactive `GravityField`).

---

## 2. Hero Graphics & Focal Element Alternatives

The hero container (`.hero`) uses `position: relative; isolation: isolate; overflow: clip;` with atmospheric wash on `::before` (`z-index: -1`), texture mask on `::after` (`z-index: -1`), optional focal backdrop at `z-index: 0`, and foreground typography (`.hero-content`) at `z-index: 1`. Choose one of five modes:

### Mode A — Full Interactive `GravityField` Canvas

Best for portfolios, creative studios, and technical landing pages (Levels 2–3).

```html
<section class="hero">
  <div class="gravity-backdrop" aria-hidden="true">
    <canvas class="gravity-canvas"></canvas>
  </div>
  <div class="container hero-content">...</div>
</section>
```

```js
mountGravityField(document.querySelector(".gravity-canvas"), {
  starCount: 82,
  enablePointer: true,
  enableShockwaves: true,
  intensity: 1,
});
```

### Mode B — Calm Ambient `GravityField`

Pure autonomous Lissajous orbit with lower node density and softer alpha. Zero pointer hijacking, zero click ripples — ideal when the hero contains dense copy or CTAs.

```js
mountGravityField(document.querySelector(".gravity-canvas"), {
  starCount: 36,
  enablePointer: false,
  enableShockwaves: false,
  intensity: 0.55,
});
```

### Mode C — Static Architectural SVG Diagram / Contour Graphic

Zero JavaScript, crisp at any DPR, automatically recolors across Light, Dark, and all 21 palettes by referencing `var(--cobalt)` and `var(--rule)`. Keep it **unboxed** behind the right side of the hero with a soft radial mask:

```html
<div class="hero-svg-backdrop" aria-hidden="true">
  <svg viewBox="0 0 640 480" fill="none" preserveAspectRatio="xMaxYMid slice">
    <g stroke="var(--rule)" stroke-width="1">
      <circle cx="420" cy="220" r="110" />
      <circle cx="420" cy="220" r="185" stroke-dasharray="4 6" />
      <line x1="180" y1="220" x2="640" y2="220" />
      <line x1="420" y1="0" x2="420" y2="480" />
    </g>
    <path
      d="M240 360 Q 370 210 580 120"
      stroke="var(--cobalt)"
      stroke-width="1.5"
      opacity="0.65"
    />
  </svg>
</div>
```

```css
.hero-svg-backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  -webkit-mask-image: radial-gradient(
    ellipse 62% 72% at 74% 46%,
    #000 30%,
    rgba(0, 0, 0, 0.45) 64%,
    transparent 92%
  );
  mask-image: radial-gradient(
    ellipse 62% 72% at 74% 46%,
    #000 30%,
    rgba(0, 0, 0, 0.45) 64%,
    transparent 92%
  );
}

.hero-svg-backdrop svg {
  width: 100%;
  height: 100%;
}
```

### Mode D — Pure Typographic Gallery Hero

Zero `<canvas>` and zero `<svg>`. Relies solely on the dual-voice `Bricolage Grotesque` + italic `Instrument Serif` headline, the 3-column hairline `.identity-strip`, and the palette's subtle `.hero::before` (`--hero-wash`) and `.hero::after` (`--palette-texture`) masks. Works seamlessly at Levels 0 and 1.

### Mode E — Editorial Portrait or Visual Split

Use when showcasing a photograph, product screenshot, or studio artifact alongside the headline.

- **Layout:** Replace single-column `.hero-copy` with an asymmetric 2-column grid that collapses cleanly at `<= 960px`:
  ```css
  .hero-split {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
    align-items: center;
    gap: clamp(2rem, 4vw, 4rem);
  }

  .hero-media {
    border-radius: 20px;
    border: 1px solid var(--rule);
    overflow: hidden;
    background: var(--chip-bg);
  }

  .hero-media img {
    width: 100%;
    aspect-ratio: 4 / 5;
    object-fit: cover;
  }

  @media (max-width: 960px) {
    .hero-split {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  ```
- **Canvas handling:** Disable `GravityField` (recommended for clean photographic clarity). If pairing a masked right-bleed visual with light ambient stars, expand `quietZone` so stars stay clear of both headline and portrait:
  ```js
  mountGravityField(canvas, {
    starCount: 32,
    enablePointer: false,
    enableShockwaves: false,
    intensity: 0.45,
    quietZone: { x: 0.32, y: 0.44, rx: 0.36, ry: 0.34, strength: 0.75 },
  });
  ```

---

## 3. Palette & Brand Accent Customization

### Locking a Single Palette (No Picker)

Pick one palette (e.g., `cedar-smoke` or `midnight-cobalt`) and lock it at bootstrap so visitors only toggle Light / Dark / System:

1. Emit the locked palette on `<html>`:
   ```html
   <html lang="en" data-palette="cedar-smoke" data-default-palette="cedar-smoke">
   ```
2. Restrict the `<head>` bootstrap allowlist to that single ID (auto-clears any stale override in storage):
   ```js
   const inlineScript = buildInlineThemeBootstrapScript({
     storagePrefix: "acme",
     defaultPalette: "cedar-smoke",
     allowedPalettes: ["cedar-smoke"],
   });
   ```
3. Omit the palette trigger button and popover from `.appearance-pill` (keep only the 3-way `.theme-switcher`).
4. *Optional CSS diet:* If locking a single textured palette like `cedar-smoke`, you only need the two shared mapping blocks at the top of `assets/palettes.css` (lines 13–120) plus that palette's light and dark `:root[data-palette="cedar-smoke"]` blocks.

### Subsetting to 4–6 Domain-Matched Palettes

Pass `allowedPalettes` to `buildInlineThemeBootstrapScript()` and filter `PALETTES` by the same array when rendering your picker:

```js
import {
  PALETTES,
  buildInlineThemeBootstrapScript,
} from "./assets/theme-bootstrap.js";

export const CURATED_PALETTES = [
  "cedar-smoke",
  "moon-haze",
  "fuji-morning",
  "lantern-dusk",
  "tottori-dunes",
];

const pickerItems = PALETTES.filter((p) => CURATED_PALETTES.includes(p.id));
const headScript = buildInlineThemeBootstrapScript({
  storagePrefix: "acme",
  defaultPalette: "cedar-smoke",
  allowedPalettes: CURATED_PALETTES,
});
```

**Recommended domain groupings:**

| Mood / Domain | Palette IDs (`allowedPalettes`) | Suggested Default |
| --- | --- | --- |
| **Editorial Warm** (essays, architecture, studios) | `cedar-smoke`, `moon-haze`, `fuji-morning`, `lantern-dusk`, `tottori-dunes`, `autumn-ridge` | `cedar-smoke` |
| **Crisp Technical** (dev tools, docs, infra) | `midnight-cobalt`, `snow-country`, `kyoto-dusk`, `low-tide`, `sage-horizon` | `midnight-cobalt` |
| **Botanical / Calm** (research, climate, wellness) | `moss-light`, `yuzu-grove`, `aurora-field`, `kelp-forest`, `low-tide` | `moss-light` |
| **Bold Print** (design agencies, zines, culture) | `indigo-hour`, `persimmon-haze`, `plum-ember`, `shrine-gate`, `red-horizon` | `indigo-hour` |

### Swapping the Baseline Accent Color Cleanly

When building directly on `assets/tokens.css` (baseline `midnight-cobalt` without `palettes.css`), replace Cobalt (`#1E3AFF` / `#6D8CFF`) by overriding this **exact set of accent tokens** in Light mode, Dark mode, and `@media (prefers-color-scheme: dark)`:

- **Core accents:** `--cobalt`, `--cobalt-fill`, `--cobalt-on-dark`, `--logo-slash-header`
- **Scroll & ink-wipe gradients:** `--scroll-mid`, `--scroll-end`, `--oss-wipe-bg`, `--oss-hover-ink`
- **Tonal chapter tokens:** `--dark-accent`, `--dark-accent-soft`, `--dark-panel-hover-border`, `--dark-token-bg`, `--dark-token-border`, `--dark-token-hover-bg`, `--dark-token-hover-border`
- **Aurora RGB channels:** `--aurora-c1`, `--aurora-c2`, `--aurora-c3`, `--aurora-c4`
- **GravityField tokens:** `--grav-star-idle`, `--grav-star-mid`, `--grav-star-hot`, `--grav-star-glow-idle`, `--grav-star-glow-hot`, `--grav-line-soft`, `--grav-line-hot`, `--grav-well-glow`, `--grav-shockwave`, `--grav-shockwave-glow`
- **Theme switcher dark shadow:** `--theme-thumb-shadow`, `--logo-slash-glow`

**Concrete Example — Swapping Cobalt to Forest Emerald (`#0F766E` light / `#2DD4BF` dark):**

```css
/* Load AFTER assets/tokens.css (omit assets/palettes.css or keep data-palette="midnight-cobalt") */
:root,
:root[data-theme="light"] {
  --cobalt: #0F766E;
  --cobalt-fill: #0F766E;
  --cobalt-on-dark: #5EEAD4;
  --on-accent: #FAFAFC;
  --on-accent-muted: #CCFBF1;
  --logo-slash-header: #0F766E;
  --scroll-mid: #14B8A6;
  --scroll-end: #5EEAD4;
  --oss-wipe-bg: linear-gradient(90deg, rgba(15, 118, 110, 0.28) 0%, rgba(15, 118, 110, 0.11) 55%, rgba(45, 212, 191, 0.04) 100%);
  --oss-hover-ink: #0F766E;

  --dark-accent: #0F766E;
  --dark-accent-soft: #0F766E;
  --dark-panel-hover-border: rgba(15, 118, 110, 0.34);
  --dark-token-bg: rgba(15, 118, 110, 0.06);
  --dark-token-border: rgba(15, 118, 110, 0.2);
  --dark-token-hover-bg: rgba(15, 118, 110, 0.13);
  --dark-token-hover-border: rgba(15, 118, 110, 0.44);

  --aurora-c1: 15, 118, 110;
  --aurora-c2: 20, 184, 166;
  --aurora-c3: 13, 148, 136;
  --aurora-c4: 56, 189, 248;

  --grav-star-idle: rgba(15, 118, 110, 0.36);
  --grav-star-mid: rgba(15, 118, 110, 0.64);
  --grav-star-hot: #0F766E;
  --grav-star-glow-idle: rgba(15, 118, 110, 0.16);
  --grav-star-glow-hot: rgba(15, 118, 110, 0.32);
  --grav-line-soft: rgba(15, 118, 110, 0.18);
  --grav-line-hot: rgba(15, 118, 110, 0.48);
  --grav-well-glow: radial-gradient(circle, rgba(15, 118, 110, 0.11) 0%, rgba(20, 184, 166, 0.04) 45%, transparent 72%);
  --grav-shockwave: rgba(15, 118, 110, 0.46);
  --grav-shockwave-glow: rgba(15, 118, 110, 0.18);
}

:root[data-resolved-theme="dark"],
:root[data-theme="dark"] {
  --cobalt: #2DD4BF;
  --cobalt-fill: #0F766E;
  --cobalt-on-dark: #5EEAD4;
  --on-accent: #FAFAFC;
  --on-accent-muted: #CCFBF1;
  --logo-slash-header: #5EEAD4;
  --logo-slash-glow: drop-shadow(0 0 10px rgba(94, 234, 212, 0.45));
  --theme-thumb-shadow: 0 0 14px rgba(94, 234, 212, 0.42), 0 2px 6px rgba(0, 0, 0, 0.45);
  --scroll-mid: #2DD4BF;
  --scroll-end: #99F6E4;
  --oss-wipe-bg: linear-gradient(90deg, rgba(15, 118, 110, 0.38) 0%, rgba(15, 118, 110, 0.16) 55%, rgba(94, 234, 212, 0.05) 100%);
  --oss-hover-ink: #FFFFFF;

  --dark-accent: #CCFBF1;
  --dark-accent-soft: #5EEAD4;
  --dark-panel-hover-border: rgba(94, 234, 212, 0.36);
  --dark-token-hover-bg: rgba(15, 118, 110, 0.28);
  --dark-token-hover-border: rgba(94, 234, 212, 0.58);

  --grav-star-idle: #0D9488;
  --grav-star-mid: #2DD4BF;
  --grav-star-hot: #F0FDFA;
  --grav-star-glow-idle: rgba(13, 148, 136, 0.55);
  --grav-star-glow-hot: rgba(94, 234, 212, 0.85);
  --grav-line-soft: #2DD4BF;
  --grav-line-hot: #99F6E4;
  --grav-well-glow: radial-gradient(circle, rgba(45, 212, 191, 0.2) 0%, rgba(15, 118, 110, 0.11) 42%, transparent 72%);
  --grav-shockwave: rgba(94, 234, 212, 0.9);
  --grav-shockwave-glow: rgba(45, 212, 191, 0.52);
}

/* Duplicate the dark block inside @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ... } }
   if supporting zero-JS OS dark mode. */
```

> **Contrast rule:** Keep `--cobalt` >= 4.5:1 against `--bg` (and `--surface`), and keep `--cobalt-fill` dark enough for `--on-accent` (`#FAFAFC`) to maintain >= 4.5:1 contrast inside solid buttons, selection highlights, and ink-wipe rows. For an **Editorial Vermilion** swap, use `--cobalt: #B93815` / `--cobalt-fill: #B93815` in Light mode and `--cobalt: #FB923C` / `--cobalt-fill: #B93815` in Dark mode.

---

## 4. Texture & Aurora Knobs

Both surface atmosphere layers are globally scaled via two CSS custom properties declared on `:root` in `assets/tokens.css`:

| Custom Property | Values | Effect |
| --- | --- | --- |
| `--ks-texture-scale` | `0` (flat) · `0.45` (tactile print) · `1` (default) · `1.35` (expressive) | Multiplies `--hero-texture-opacity`: `calc(0.5 * var(--ks-texture-scale, 1))` in Light mode, `calc(0.65 * var(--ks-texture-scale, 1))` in Dark mode. Set `0` to disable hero textures completely without touching selectors. |
| `--ks-aurora-scale` | `0` (off) · `0.5` (subtle) · `1` (default) | Multiplies `--dark-aurora-opacity`: `0.16` (baseline) / `0.26` (textured) in Light mode, `0.72` (baseline) / `0.78` (textured) in Dark mode. |

### Selecting From the 20 Texture Families

Each textured palette (`01`–`20`) pairs its colors with a distinct CSS gradient or inline SVG tile (`--palette-texture`). You can also transplant any `--palette-texture` value onto another palette by re-tinting its `rgba(...)` stroke/fill color:

| Visual Family | Texture Patterns (Palette ID & Spec) |
| --- | --- |
| **Architectural Linework** | **Hatching** (`indigo-hour`, `-45deg`, 11px) · **Engraving** (`moss-light`, cross-hatch `-45deg` 9px + `45deg` 18px) · **Fluted glass** (`kelp-forest`, vertical ribs 14px) · **Flow lines** (`cedar-smoke`, 96×24 quadratic waves) · **Wave lines** (`low-tide`, 64×14 sine waves) · **Contour bands** (`fuji-morning`, 180×90 topographic curves) |
| **Print Halftones & Dots** | **Ring halftone** (`harbor-dawn`, 13px hollow circles) · **Triangle dots** (`yuzu-grove`, 18×16 triangles) · **LED matrix** (`aurora-field`, 13px filled dots) · **Hex dots** (`sage-horizon`, 22×19 offset hex grid) · **Diamond dots** (`autumn-ridge`, 13px rotated squares) · **45° halftone** (`red-horizon`, 14px diagonal dual-dot grid) |
| **Organic Film & Grain** | **Film grain** (`moon-haze`, 140×140 SVG `fractalNoise`, `baseFrequency=0.85`) · **Mezzotint** (`tottori-dunes`, 120×120 SVG `turbulence`, `baseFrequency=0.45`) |
| **Digital, Typographic & Dither** | **Digits** (`kyoto-dusk`, 64×48 monospace numeral matrix) · **ASCII** (`snow-country`, 80×36 ramp `.:-=+*#%@`) · **Braille** (`lantern-dusk`, 14×14 4-dot cell) · **Bayer dither** (`persimmon-haze`, 10×10 8×8-style ordered squares) · **Pixel dither** (`plum-ember`, 10×10 outlined cells) · **CRT scanlines** (`shrine-gate`, 4px horizontal + 6px vertical triad) |

See [palettes-and-theming.md](palettes-and-theming.md) for the exact CSS/SVG definitions of all 20 textures.

---

## 5. Motion & Pointer Micro-Interaction Knobs

### Programmatic Motion Attribute (`data-ks-motion`)

Set `data-ks-motion` on `<html>` to dial down CSS motion site-wide without removing `assets/kinetic.css`:

| `<html>` Attribute | Scroll/View Timelines | Directional Ink-Wipes | View Transitions | Scroll Reading Thread |
| --- | --- | --- | --- | --- |
| *(omitted — default)* | Full (`scroll()` parallax + `view()` chapter scale & row glide) | Full (`0.45s–0.58s`) | `0.28s` leave / `0.44s` enter | Active (`2px` gradient bar) |
| `data-ks-motion="reduced"` | Disabled (`transform: none; opacity: 1; border-radius: 0`) | Preserved | Snappy (`0.14s` leave / `0.18s` enter) | Active |
| `data-ks-motion="none"` | Disabled | Instant (`0.01ms`) | Instant (`0.01ms`) | Hidden (`scaleX(0)`) |

*(OS `@media (prefers-reduced-motion: reduce)` always overrides to static/instant regardless of `data-ks-motion`.)*

### Granular JS Flags (`mountKineticInteractions`)

Toggle individual micro-interactions or tune magnetic pull in `assets/ink-wipe.js`:

```js
const stopKinetic = mountKineticInteractions({
  root: document,          // or a scoped HTMLElement / ShadowRoot
  directionalWipe: true,   // sets data-wipe="top" | "bottom" on entry edge
  magneticNav: false,      // disable magnetic hover pull on .nav-link
  magneticStrength: { x: 4, y: 2.5 }, // gentler pull (default: { x: 6, y: 4 })
  spotlight: true,         // updates --lab-x / --lab-y on .lab-stage
  accordion: true,         // delegated [data-role-trigger] + [data-toggle-all-roles]
});
```

### Selective CSS Overrides

Disable specific kinetic effects without dropping to `data-ks-motion="reduced"`:

```css
/* Disable MPA View Transitions while keeping scroll timelines */
@view-transition {
  navigation: none;
}

/* Disable hero horizontal scroll parallax only */
.hero-line-1,
.hero-line-3,
.hero-line-2 .chromatic-pill-shell {
  animation: none;
  transform: none;
}

/* Disable tonal chapter entry scale-in only */
.dark-chapter {
  animation: none;
  border-radius: 0;
}
```

---

## 6. Open-Slash Brand Mark Parameterization

The Kinetic / Slash brand mark pairs a tight geometric initial (`fill="currentColor"`) with an open right-leaning slash (`fill="var(--logo-slash)"`) that nudges diagonally up-right on hover.

### Invariant Geometry Contract

- **Canvas:** `viewBox="0 0 40 36"` (rendered `30×27px` in `.site-header`, `38×34px` in `.site-footer`, with `overflow: visible` so the hover nudge never clips).
- **Initial bounding box:** `x ∈ [2, 23]`, `y ∈ [3, 33]` (`21 × 30` units), primary vertical stem weight **`5.4` units** (`4.5` units for 3-stem letters like `m`).
- **Baseline clearance:** **`2.2` units** between the glyph's right edge (`x = 23`) and the slash's bottom-left vertex (`x = 25.2`).
- **Constant Open-Slash path:**
  ```
  M33.7 3H39L30.5 33H25.2L33.7 3Z
  ```
  Horizontal width **`5.3` units** (`39 - 33.7`), height `30` units (`y = 3..33`), horizontal skew `8.5` units (`33.7 - 25.2`), producing an exact **`15.82°` clockwise slant** (`atan(8.5 / 30)`).
- **Hover / focus kinetic nudge:**
  ```css
  .brand-svg .logo-slash {
    filter: var(--logo-slash-glow);
    transition: transform 0.42s var(--ease-out-expo), fill 0.3s ease;
    transform-origin: center center;
  }
  .brand-lockup:hover .brand-svg .logo-slash,
  .brand-lockup:focus-visible .brand-svg .logo-slash {
    transform: translate(1.6px, -1.2px);
  }
  ```

### Neutral Single-Initial Monogram Examples (`a/`, `k/`, `m/`, `s/`)

Swap the first `<path>` inside `<svg class="brand-svg" viewBox="0 0 40 36" fill="none" aria-hidden="true">` while keeping the invariant `.logo-slash` path:

```html
<!-- a/ (geometric single-story lowercase a; uses fill-rule="evenodd" for inner counter) -->
<svg class="brand-svg" viewBox="0 0 40 36" fill="none" aria-hidden="true">
  <path
    class="logo-glyph"
    fill="currentColor"
    fill-rule="evenodd"
    d="M12.2 10.6C14.7 10.6 16.5 11.4 17.6 12.8V11H23V33H17.6V30.8C16.4 32.3 14.5 33.2 12 33.2C6.2 33.2 2 28.5 2 21.9C2 15.3 6.3 10.6 12.2 10.6ZM12.8 15.6C9.5 15.6 7.4 18.2 7.4 21.9C7.4 25.6 9.5 28.2 12.8 28.2C15.9 28.2 17.6 25.7 17.6 21.9C17.6 18.1 15.9 15.6 12.8 15.6Z"
  />
  <path class="logo-slash" fill="var(--logo-slash)" d="M33.7 3H39L30.5 33H25.2L33.7 3Z" />
</svg>

<!-- k/ (full-height 5.4-unit ascender stem + geometric diagonals) -->
<svg class="brand-svg" viewBox="0 0 40 36" fill="none" aria-hidden="true">
  <path
    class="logo-glyph"
    fill="currentColor"
    d="M2 3H7.4V18.8L16.4 10.6H23L13.5 19.3L23 33H16.6L9.7 22.8L7.4 24.9V33H2V3Z"
  />
  <path class="logo-slash" fill="var(--logo-slash)" d="M33.7 3H39L30.5 33H25.2L33.7 3Z" />
</svg>

<!-- m/ (three 4.5-unit geometric stems inside x: 1..23) -->
<svg class="brand-svg" viewBox="0 0 40 36" fill="none" aria-hidden="true">
  <path
    class="logo-glyph"
    fill="currentColor"
    d="M1 11H5.5V13.6C6.5 11.7 8.1 10.6 10.2 10.6C12.2 10.6 13.5 11.6 14.2 13.4C15.3 11.6 17 10.6 19.1 10.6C21.8 10.6 23 12.9 23 16.9V33H18.5V18.4C18.5 16.3 17.7 15.2 16.3 15.2C14.9 15.2 14.3 16.5 14.3 18.7V33H9.8V18.4C9.8 16.3 9 15.2 7.6 15.2C6.2 15.2 5.5 16.5 5.5 18.7V33H1V11Z"
  />
  <path class="logo-slash" fill="var(--logo-slash)" d="M33.7 3H39L30.5 33H25.2L33.7 3Z" />
</svg>

<!-- s/ (5.4-unit rounded spine inside x: 2..23) -->
<svg class="brand-svg" viewBox="0 0 40 36" fill="none" aria-hidden="true">
  <path
    class="logo-glyph"
    fill="none"
    stroke="currentColor"
    stroke-width="5.4"
    stroke-linecap="round"
    d="M19.8 15.6C18.6 13.8 16.2 13.1 12.6 13.1C8.3 13.1 5.4 14.8 5.4 17.5C5.4 20.1 7.9 21.1 12.8 21.8C17.8 22.5 20.3 23.7 20.3 26.5C20.3 29.4 17.2 30.8 12.4 30.8C8.4 30.8 5.8 29.7 4.7 27.9"
  />
  <path class="logo-slash" fill="var(--logo-slash)" d="M33.7 3H39L30.5 33H25.2L33.7 3Z" />
</svg>
```

- **Two-character initials (e.g., `ar/`):** Expand the viewBox to `0 0 56 36`, render at `42×27px`, place the two initials inside `x ∈ [2, 39]`, and translate the invariant slash `+16` units right (`M49.7 3H55L46.5 33H41.2L49.7 3Z`) to preserve exact `5.3`-unit width, `15.82°` slant, and `2.2`-unit baseline clearance.

### Wordmark-Only Alternative (No Monogram SVG)

When an organization or product name reads better without a monogram, keep the three-part typographic wordmark:

```html
<a class="brand-lockup" href="/" aria-label="acme.dev — Home">
  <span class="brand-wordmark" aria-hidden="true">
    <span>acme</span>
    <span class="brand-wordmark-dot">.</span>
    <span class="brand-wordmark-tld">dev</span>
  </span>
</a>
```

The colored dot inherits `var(--logo-slash)` (weight `800`), while `.brand-wordmark-tld` starts at `var(--muted)` (weight `600`) and transitions smoothly to `var(--ink)` on hover/focus.

---

## 7. Typography & Density Calibration

### Magazine Editorial vs. Compact Docs / Web App Density

The default system is calibrated for generous editorial breathing room. For documentation portals, dashboards, or dense directories, tighten rhythm proportionally without touching typography contrast or tap-target minimums (`44px`):

| Parameter | Editorial Default | Tighter Docs / App Density |
| --- | --- | --- |
| `--max-w` | `1440px` | `1280px` |
| `--gutter` | `clamp(1.25rem, 4vw, 4rem)` | `clamp(1rem, 2.5vw, 2.25rem)` |
| Section vertical padding | `clamp(3.6rem, 7.5vw, 6.2rem)` top / `clamp(4.2rem, 8vw, 6.8rem)` bottom | `clamp(2rem, 4vw, 3.25rem)` top & bottom |
| Masthead padding | `clamp(2.4rem, 5.8vw, 4.4rem)` top / `clamp(2rem, 4.5vw, 3.2rem)` bottom | `clamp(1.5rem, 3vw, 2.5rem)` top / `clamp(1.25rem, 2.5vw, 2rem)` bottom |
| Ledger row padding | `clamp(1.35rem, 2.5vw, 2rem)` | `clamp(0.85rem, 1.5vw, 1.15rem)` |
| Prose measure (`max-width`) | `68ch` | `64ch`–`72ch` (never exceed `72ch`) |
| Hero min-height | `calc(82vh - 4.5rem)` | `auto` (content-driven padding `clamp(2rem, 5vh, 3.5rem)`) |

### Rules for Swapping Fonts

If a project requires different typefaces, swap `--font-display`, `--font-serif`, and `--font-body` in `:root` while **preserving all four typographic roles**:

1. **Display (`--font-display`):** High-character grotesque or neo-grotesque with weights `600`, `700`, `800` that handles tight negative tracking (`-0.04em`) cleanly.
2. **Accent Serif (`--font-serif`):** High-contrast editorial serif with a true calligraphic `italic` cut at weight `400` — used sparingly for highlighted phrases, section asides, and masthead subtitles.
3. **Body (`--font-body`):** Crisp, neutral geometric/humanist sans (`400`, `500`, `600`) legible at `1rem–1.12rem` with `1.6–1.72` line height.
4. **Technical Mono:** Always keep the OS monospace stack (`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`) paired with `font-variant-numeric: tabular-nums` — do not pay a webfont download for monospace unless building a code-first IDE.

**Tested drop-in font swaps:**
- *Technical Studio:* `"Space Grotesk"` (display) + `"Newsreader"` italic (serif) + `"Inter"` (body)
- *Warm Literary:* `"Syne"` or `"Plus Jakarta Sans"` (display) + `"Fraunces"` italic (serif) + `"IBM Plex Sans"` (body)
- *Zero-Webfont System Fast Path:* `system-ui, -apple-system, sans-serif` (display & body) + `Georgia, "Iowan Old Style", serif` (italic serif)

---

## 8. Anti-Patterns (Bad vs. Good)

| # | Anti-Pattern (Breaks the Aesthetic) | Correct Kinetic / Slash Pattern |
| --- | --- | --- |
| **1. Boxing the canvas or texture** | Placing `<canvas class="gravity-canvas">` or `--palette-texture` inside a rounded card with `border: 1px solid var(--rule)` and an opaque background box. | Keep `.gravity-backdrop`, `.hero::before`, and `.hero::after` **full-bleed** behind typography (`position: absolute; inset: 0`) with soft radial `mask-image` falloffs so visuals dissolve seamlessly into `--bg`. |
| **2. Black inverted sections in Light mode** | Hard-coding `background: #0B0C10; color: #FFFFFF` for feature bands or footers when the site is in Light mode, creating harsh contrast seams against warm palettes like `cedar-smoke` or `fuji-morning`. | Use the semantic tonal chapter tokens (`--dark-bg`, `--footer-bg`, `--dark-ink`). They resolve to soft tinted paper (`--p-chapter`, `#F2F4F9`) in Light mode and deep pigmented tones only in Dark mode. |
| **3. Omitting `data-resolved-theme` on `<html>`** | Relying solely on `data-theme="system"` without setting `data-resolved-theme="light" \| "dark"` in `<head>`, causing textured palettes (`01`–`20`) to stay stuck in Light mode on dark OS machines. | Always run `buildInlineThemeBootstrapScript()` in `<head>` before stylesheets and `installAppearancePersistence()` on boot so `data-resolved-theme` stays exact across System, Light, Dark, and OS toggles. |
| **4. Compact icon pills without 44px hit targets** | Rendering `32px–38px` desktop icon buttons (`.header-icon-btn`, `.palette-trigger`, `.cmdk-trigger`) with no invisible hit-area expansion and no coarse-pointer resize. | Add an invisible `::after { content: ""; position: absolute; inset: -3px; }` (or `-4px`) hit-target expander on desktop **and** upgrade controls to `44×44px` inside `@media (pointer: coarse)`. |
| **5. Ignoring `prefers-reduced-motion` in JS or CSS** | Running `requestAnimationFrame` loops, magnetic cursor transforms, or `animation-timeline: scroll()` unconditionally without checking reduced-motion preferences. | Gate CSS scroll/view timelines inside `@media (prefers-reduced-motion: no-preference)`, keep the `prefers-reduced-motion: reduce` fallback block in `kinetic.css`, and let `mountGravityField()` render its static constellation frame when reduced motion is active. |
| **6. Monospace uppercase eyebrows everywhere** | Putting `01 / FEATURED WORK` uppercase monospace eyebrows above every section heading, card title, and hero statement (generic SaaS template noise). | Let big `Bricolage Grotesque` headings paired with italic `Instrument Serif` asides establish hierarchy. Reserve uppercase monospace (`0.72rem–0.76rem`, `0.08em–0.09em` tracking) strictly for structural chrome: TOC labels, `Cmd+K` group headers, telemetry axis labels, and `Default` badges. |
