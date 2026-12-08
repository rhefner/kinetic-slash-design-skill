# Palettes, Surface Textures & Zero-FOUC Theming Engine

Complete specification of the 21-palette light/dark theme engine (`assets/palettes.css` + `assets/theme-bootstrap.js`), surface texture & aurora placement rules, HTML root attribute contract, zero-FOUC bootstrap, SPA/bfcache persistence, and accessible Appearance Switcher UI.

---

## Attribution

The 20 textured gradient color schemes (`01` `indigo-hour` through `20` `red-horizon`) are adapted from **Damir Sokolovsky (`@heydamir`)**, ["20 textured gradients for your next project"](https://x.com/heydamir/status/2127852614994075657). Palette `00` (`midnight-cobalt`) is the baseline Kinetic / Slash gallery-cobalt theme defined in `assets/tokens.css`.

---

## 1. Shared Semantic Derivation Architecture (`assets/palettes.css`)

Rather than duplicating 50+ semantic tokens inside every palette (which would produce 2,000+ redundant lines), `assets/palettes.css` uses a **two-tier token architecture**:

1. **Two Shared Semantic Mapping Blocks** (lines 13–120 of `assets/palettes.css`):
   - **Light mapping:** `:root[data-palette]:not([data-palette="midnight-cobalt"]), :root[data-palette]:not([data-palette="midnight-cobalt"])[data-theme="light"]`
   - **Dark overrides:** `:root[data-palette]:not([data-palette="midnight-cobalt"])[data-resolved-theme="dark"], :root[data-palette]:not([data-palette="midnight-cobalt"])[data-theme="dark"]`
   These two blocks map every UI token (`--bg`, `--surface`, `--header-bg`, `--ink`, `--cobalt`, `--rule`, `--dark-*`, `--footer-*`, `--grav-*`, `--aurora-*`, `--hero-wash`, `--hero-texture-opacity`) from 21 compact `--p-*` primitives.
2. **Per-Palette Primitive Blocks:** Each palette (`01`–`20`) declares only its Light and Dark `--p-*` primitives plus `--palette-texture`:
   - Surfaces: `--p-bg`, `--p-bg-rgb`, `--p-surface`, `--p-chapter`, `--p-footer`
   - Ink & Accents: `--p-ink`, `--p-ink-rgb`, `--p-body`, `--p-muted`, `--p-accent`, `--p-accent-rgb`, `--p-accent-soft`, `--p-fill`, `--p-fill-rgb`
   - Constellation Stars: `--p-star1`, `--p-star1-rgb`, `--p-star2`, `--p-star2-rgb`, `--p-star-hot`, `--p-star-hot-rgb`
   - Gradient / Aurora Stops: `--p-g1`, `--p-g2`, `--p-g3`, `--p-g4` (unwrapped `R, G, B` triplets), `--p-g2-hex`, `--p-g3-hex`
   - Surface Pattern: `--palette-texture`

### Why Tonal Chapters Replace Black Bands in Light Mode

In Light mode, `.dark-chapter` and `.site-footer` do **not** drop into hard-coded `#0B0C10` black slabs. Instead, the shared Light mapping binds `--dark-bg: var(--p-chapter)`, `--footer-bg: var(--p-footer)`, `--dark-panel: #FFFFFF`, and `--dark-ink: var(--p-ink)`:

- Warm paper palettes (`cedar-smoke` `#F1ECE5`, `yuzu-grove` `#F4F1E0`, `autumn-ridge` `#F5ECE4`) keep soft, cohesive tinted paper chapters in Light mode and shift into deep pigmented surfaces (`#211C18`, `#202817`, `#2A1811`) in Dark mode.
- Every palette preserves >= 4.5:1 WCAG AA contrast across `--bg`, `--surface`, `--dark-bg`, `--footer-bg`, and solid `--cobalt-fill` surfaces (`--on-accent: #FAFAFC`).

---

## 2. Texture & Atmospheric Wash Placement Rules

Surface textures and gradient washes are strictly **unboxed**, **pointer-inert** (`pointer-events: none`), placed behind foreground copy (`z-index: -1` inside an `isolation: isolate` host), and **never use `mix-blend-mode`** (avoiding Safari/Chromium compositing seams and protecting deterministic WCAG text contrast).

### Hero Wash & Radial Texture Mask (`.hero::before` & `.hero::after`)

```css
.hero {
  position: relative;
  isolation: isolate;
  overflow: clip;
}

.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--hero-wash);
  /* Palettes 01–20:
     Light: radial-gradient(ellipse 56% 62% at 72% 42%, rgba(var(--p-g2), 0.16) 0%, rgba(var(--p-g3), 0.09) 48%, transparent 76%)
     Dark:  radial-gradient(ellipse 56% 62% at 72% 42%, rgba(var(--p-g2), 0.28) 0%, rgba(var(--p-g3), 0.14) 48%, transparent 76%) */
  pointer-events: none;
  z-index: -1;
}

.hero::after {
  content: "";
  position: absolute;
  inset: 0;
  background-image: var(--palette-texture);
  opacity: var(--hero-texture-opacity);
  /* Light: calc(0.5 * var(--ks-texture-scale, 1))
     Dark:  calc(0.65 * var(--ks-texture-scale, 1)) */
  pointer-events: none;
  z-index: -1;
  -webkit-mask-image: radial-gradient(
    ellipse 58% 64% at 72% 44%,
    black 0%,
    rgba(0, 0, 0, 0.42) 52%,
    transparent 78%
  );
  mask-image: radial-gradient(
    ellipse 58% 64% at 72% 44%,
    black 0%,
    rgba(0, 0, 0, 0.42) 52%,
    transparent 78%
  );
}
```

The `72% 44%` focal anchor biases texture and color tint softly toward the right visual field so left-column display headlines remain razor-crisp against clean `--bg`.

### Tonal Chapter Header Texture & Drifting Aurora (`.lab-stage::before` & `.lab-aurora`)

```css
.lab-stage {
  --lab-x: 52%;
  --lab-y: 44%;
  position: relative;
  isolation: isolate;
}

.lab-stage::before {
  content: "";
  position: absolute;
  inset: 0 0 auto 0;
  height: 22rem;
  background-image: var(--palette-texture);
  -webkit-mask-image: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.9) 0%,
    rgba(0, 0, 0, 0.45) 55%,
    transparent 100%
  );
  mask-image: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.9) 0%,
    rgba(0, 0, 0, 0.45) 55%,
    transparent 100%
  );
  pointer-events: none;
  z-index: -1;
}

.lab-aurora {
  position: absolute;
  top: clamp(-3rem, -4vw, -1rem);
  left: -8%;
  right: -8%;
  height: clamp(20rem, 44vw, 36rem);
  z-index: -1;
  pointer-events: none;
  opacity: var(--dark-aurora-opacity);
  /* Light: 0.16 (00) / 0.26 (01–20) * var(--ks-aurora-scale, 1)
     Dark:  0.72 (00) / 0.78 (01–20) * var(--ks-aurora-scale, 1) */
  filter: blur(74px);
  background:
    radial-gradient(
      ellipse 40% 58% at var(--lab-x, 52%) var(--lab-y, 42%),
      rgba(var(--aurora-c2), var(--aurora-a1)) 0%,
      rgba(var(--aurora-c1), 0) 74%
    ),
    radial-gradient(
      ellipse 58% 54% at var(--aurora-pos, 32%) 42%,
      rgba(var(--aurora-c1), var(--aurora-a2)) 0%,
      rgba(var(--aurora-c3), var(--aurora-a3)) 48%,
      rgba(var(--aurora-fade-rgb), 0) 78%
    ),
    linear-gradient(
      var(--aurora-angle, 132deg),
      rgba(var(--aurora-c1), var(--aurora-a4)) 0%,
      rgba(var(--aurora-c2), var(--aurora-a5)) 52%,
      rgba(var(--aurora-c4), var(--aurora-a6)) 100%
    );
  animation: aurora-drift 14s ease-in-out infinite alternate;
}
```

---

## 3. Complete 21-Palette Reference Table (`00`–`20`)

Every Light and Dark `bg / ink / accent / fill` tuple below matches the exact CSS values in `assets/tokens.css` (`00`) and `assets/palettes.css` (`01`–`20`). SVG/CSS texture alpha is `0.11` (`0.06` secondary) in Light mode and `0.16` (`0.09` secondary) in Dark mode, except SVG noise filters (`moon-haze` `0.13` / `0.18`; `tottori-dunes` `0.14` / `0.20`).

| # | Palette ID | Name | Texture Pattern & Tile Geometry | 5 Hex Stops | Light (`bg` / `ink` / `accent` / `fill`) | Dark (`bg` / `ink` / `accent` / `fill`) |
| --- | --- | --- | --- | --- | --- | --- |
| `00` | `midnight-cobalt` | Midnight Cobalt | **Smooth aurora** (classic) — `--palette-texture: none` | `#0B0C10` `#131620` `#1E3AFF` `#60A5FA` `#FAFAFC` | `#FAFAFC` / `#0B0C10` / `#1E3AFF` / `#1E3AFF` | `#0B0C10` / `#F4F5F8` / `#6D8CFF` / `#1E3AFF` |
| `01` | `indigo-hour` | Indigo hour | **Hatching** (period 11 px) — CSS `repeating-linear-gradient(-45deg, 0 1px, transparent 1px 11px)` | `#23284F` `#403D6E` `#826897` `#DBA29E` `#F4C99E` | `#FBF8F6` / `#171A33` / `#403D6E` / `#23284F` | `#0D0F1E` / `#F6F2F4` / `#F4C99E` / `#403D6E` |
| `02` | `cedar-smoke` | Cedar smoke | **Flow lines** (spacing 12 px) — `96×24` SVG dual quadratic paths (`stroke-width: 1.1`) | `#1E1A17` `#3A312A` `#685B50` `#A09487` `#CFC6BA` | `#FAF8F5` / `#1E1A17` / `#5D5045` / `#3A312A` | `#13100E` / `#F4EFE9` / `#CFC6BA` / `#5D5045` |
| `03` | `moon-haze` | Moon haze | **Film grain** (5% lightness) — `140×140` SVG `feTurbulence` (`fractalNoise`, `baseFrequency: 0.85`, `numOctaves: 3`) | `#3A404E` `#A19D98` `#E2D8C7` `#747883` `#232836` | `#FAF8F4` / `#1A1F2B` / `#3A404E` / `#232836` | `#11141C` / `#F4F0E8` / `#E2D8C7` / `#3A404E` |
| `04` | `kyoto-dusk` | Kyoto dusk | **Digits** (cell 16 px) — `64×48` SVG monospace `9px` 3×4 numeral grid (`0 4 7 2` / `9 1 6 8` / `3 5 0 9`) | `#0A1633` `#1E3D6E` `#8294A8` `#EBAE7E` `#E66C27` | `#FAF9F7` / `#0A1633` / `#B84C12` / `#B84C12` | `#070F22` / `#F6F3EE` / `#F09B5E` / `#B84C12` |
| `05` | `harbor-dawn` | Harbor dawn | **Ring halftone** (cell 13 px) — `13×13` SVG hollow circle (`r: 3.6`, `stroke-width: 1.1`) | `#0F1A30` `#263953` `#62687C` `#B28887` `#D9AB9E` | `#FBF8F7` / `#0F1A30` / `#854F50` / `#263953` | `#0B1222` / `#F7F3F1` / `#DFB2A5` / `#263953` |
| `06` | `moss-light` | Moss light | **Engraving** (3 layers at 9 px) — CSS dual `repeating-linear-gradient` (`-45deg` 9px + `45deg` 18px) | `#DFE3D3` `#A6B79C` `#5D765D` `#223225` `#090D0A` | `#F8F9F5` / `#101812` / `#3B543D` / `#223225` | `#090D0A` / `#F1F3EC` / `#A6B79C` / `#445D45` |
| `07` | `yuzu-grove` | Yuzu grove | **Triangle dots** (cell 18 px) — `18×16` SVG filled triangle (`9,2 14,12 4,12`) | `#F3EFD2` `#E9DEA1` `#CFC770` `#99A454` `#5B6E3B` | `#FCFBF3` / `#1B2212` / `#4B5E2E` / `#4B5E2E` | `#12160D` / `#F7F5E8` / `#E9DEA1` / `#4F6232` |
| `08` | `aurora-field` | Aurora field | **LED matrix** (pitch 13 px) — `13×13` SVG filled circle (`cx/cy: 6.5`, `r: 3.1`) | `#8AAEDB` `#9BC79F` `#487F48` `#0F271A` `#050807` | `#F6FAF7` / `#091810` / `#2D6333` / `#2D6333` | `#050807` / `#F0F5F2` / `#9BC79F` / `#356A39` |
| `09` | `sage-horizon` | Sage horizon | **Hex dots** (pitch 13 px) — `22×19` SVG dual offset circles (`r: 2.5` at `(5.5, 4.8)` & `(16.5, 14.2)`) | `#0E1A31` `#2B4872` `#7C9FC4` `#9DBB87` `#6F9658` | `#F7FAF9` / `#0E1A31` / `#2B4872` / `#2B4872` | `#0A1222` / `#F2F5F8` / `#9DBB87` / `#2B4872` |
| `10` | `kelp-forest` | Kelp forest | **Fluted glass** (rib 14 px) — CSS `repeating-linear-gradient(90deg, 0 2px, transparent 2px 7px, soft 7px 14px)` | `#08130F` `#15332F` `#51664D` `#A5A36E` `#E3D7A4` | `#FAF9F4` / `#0B1B16` / `#1C4942` / `#15332F` | `#08130F` / `#F5F2E8` / `#E3D7A4` / `#1B463F` |
| `11` | `low-tide` | Low tide | **Wave lines** (pitch 14 px) — `64×14` SVG cubic sine wave (`stroke-width: 1.15`) | `#C8D5C7` `#86B1AC` `#3E767E` `#173C4A` `#0A1A24` | `#F6F9F8` / `#0A1A24` / `#265B64` / `#173C4A` | `#08141C` / `#F1F6F5` / `#86B1AC` / `#2B5E66` |
| `12` | `fuji-morning` | Fuji morning | **Contour bands** (5.5% lightness) — `180×90` SVG 3-tier quadratic topographic curves (`stroke-width: 1.15`) | `#F4EAE2` `#ECC8B8` `#C0B7BE` `#7989A7` `#3E5079` | `#FBF8F5` / `#1A2236` / `#3E5079` / `#3E5079` | `#121724` / `#F7F1EC` / `#ECC8B8` / `#3E5079` |
| `13` | `snow-country` | Snow country | **ASCII** (`ramp .:-=+*#%@`) — `80×36` SVG monospace `9px` alternating ramp rows | `#D6DADF` `#C7CDD4` `#9BA2AC` `#59606B` `#252A32` | `#F8F9FA` / `#181C22` / `#39404A` / `#252A32` | `#111318` / `#F3F5F7` / `#D6DADF` / `#4B525D` |
| `14` | `lantern-dusk` | Lantern dusk | **Braille** (dot pitch 7 px) — `14×14` SVG 4-dot cell (`r: 1.1` at `(3,3)`, `(8,3)`, `(3,8)`, `(8,11)`) | `#28344F` `#65637A` `#C1AC9A` `#BDA6A3` `#8E939E` | `#FAF8F6` / `#1B2336` / `#494761` / `#28344F` | `#101522` / `#F5F1EE` / `#D4BEAB` / `#56546C` |
| `15` | `tottori-dunes` | Tottori dunes | **Mezzotint** (grain 4 px) — `120×120` SVG `feTurbulence` (`turbulence`, `baseFrequency: 0.45`, `numOctaves: 2`) | `#1A2B4A` `#476285` `#B2B4AF` `#CCA371` `#A9733F` | `#FAF8F4` / `#132038` / `#8A5929` / `#1A2B4A` | `#0D1526` / `#F6F3EC` / `#D9B17E` / `#8A5929` |
| `16` | `autumn-ridge` | Autumn ridge | **Diamond dots** (cell 13 px) — `13×13` SVG filled diamond (`6.5,2 11,6.5 6.5,11 2,6.5`) | `#24160F` `#5D2E1C` `#A45631` `#D38D5C` `#EAC08C` | `#FCF8F4` / `#24160F` / `#944926` / `#5D2E1C` | `#150D09` / `#F9F3EC` / `#EAC08C` / `#944926` |
| `17` | `persimmon-haze` | Persimmon haze | **Bayer dither** (8×8 at 5 px) — `10×10` SVG 3 ordered `2.5×2.5` pixel cells | `#C4CCD3` `#D3BEB8` `#E0A68F` `#E28058` `#D45530` | `#FAF8F7` / `#1A191D` / `#B54220` / `#B54220` | `#141214` / `#F7F3F1` / `#ED936D` / `#B54220` |
| `18` | `plum-ember` | Plum ember | **Pixel dither** (cell 10 px) — `10×10` SVG outlined `7×7` square (`stroke-width: 0.9`) | `#2A0E16` `#8F302B` `#BB866C` `#8CBBC4` `#D8D3DC` | `#FAF8F9` / `#220D14` / `#8F302B` / `#8F302B` | `#15090D` / `#F6F2F4` / `#8CBBC4` / `#8F302B` |
| `19` | `shrine-gate` | Shrine gate | **CRT scanlines** (triad 18 px) — CSS `0deg` 4px horizontal + `90deg` 6px vertical scanlines | `#10121E` `#2D1827` `#7C2D32` `#C57B71` `#E2D3CE` | `#FBF8F7` / `#151420` / `#7C2D32` / `#7C2D32` | `#0D0E17` / `#F6F0EE` / `#D99288` / `#7C2D32` |
| `20` | `red-horizon` | Red horizon | **Halftone** (14 px at 45°) — `14×14` SVG diagonal dot pair (`r: 2.3` at `(3.5, 3.5)` & `(10.5, 10.5)`) | `#0C0B0C` `#7A2621` `#D7585E` `#EEB0BD` `#C2C6CD` | `#FAF8F9` / `#121012` / `#A82D34` / `#A82D34` | `#0C0B0C` / `#F7F3F5` / `#EC7A80` / `#A82D34` |

*(Default site palette constant in `assets/theme-bootstrap.js`: `DEFAULT_SITE_PALETTE = "cedar-smoke"`.)*

---

## 4. `<html>` Root Attribute Contract

Every theme and palette rule keys off five synchronized properties on `document.documentElement`:

| Attribute / Style | Allowed Values | Owner | Purpose |
| --- | --- | --- | --- |
| `data-default-palette` | Any valid `PaletteId` | SSR / Static HTML | Declares the page or site default palette (`cedar-smoke` by default) so visitors can reset back to it. |
| `data-palette` | Any valid `PaletteId` | SSR -> `<head>` script -> Runtime | Active palette matching `palettes.css` selectors. Precedence: **live preview > stored override > `data-default-palette` > `DEFAULT_SITE_PALETTE`**. |
| `data-theme` | `"light"` \| `"dark"` \| `"system"` | `<head>` script -> Runtime | User's explicit theme preference. |
| `data-resolved-theme` | `"light"` \| `"dark"` | `<head>` script -> Runtime | Concrete resolved mode computed synchronously via `matchMedia("(prefers-color-scheme: dark)")` whenever `data-theme="system"`. |
| `style.colorScheme` | `"light"` \| `"dark"` \| `""` | `<head>` script -> Runtime | Explicit scheme when overridden; empty string (`""`) under `"system"` so `:root { color-scheme: light dark; }` lets native browser scrollbars and inputs follow OS mode. |

### Why `data-resolved-theme` Is Mandatory

Without `data-resolved-theme`, CSS cannot match a visitor who chooses `data-theme="system"` on a dark OS unless every palette's Dark block is duplicated inside `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"])[data-palette="..."] }` — doubling `palettes.css` from ~1,360 lines to ~2,700+ lines. Computing `data-resolved-theme` synchronously in `<head>` collapses every palette to a single dark selector (`[data-resolved-theme="dark"], [data-theme="dark"]`), while `tokens.css` retains a `@media (prefers-color-scheme: dark)` block solely as a zero-JS fallback for baseline `midnight-cobalt`.

---

## 5. Zero-FOUC `<head>` Bootstrap & Storage Persistence (`assets/theme-bootstrap.js`)

### `<head>` Placement & Inline Script Builder

Emit `buildInlineThemeBootstrapScript()` as a synchronous inline `<script>` inside `<head>` **before** any `<link rel="stylesheet">` so `<html>` carries the final `data-theme`, `data-resolved-theme`, `data-palette`, and `style.colorScheme` before first paint:

```js
import { buildInlineThemeBootstrapScript } from "./assets/theme-bootstrap.js";

const inlineHeadScript = buildInlineThemeBootstrapScript({
  storagePrefix: "ks",            // reads/writes `ks-theme` and `ks-palette`
  defaultPalette: "cedar-smoke",  // fallback when data-default-palette is absent/invalid
  allowedPalettes: PALETTE_IDS,   // restrict to a subset array to lock or curate palettes
});
```

```html
<html lang="en" data-palette="cedar-smoke" data-default-palette="cedar-smoke">
  <head>
    <meta charset="utf-8" />
    <script>/* output of buildInlineThemeBootstrapScript() */</script>
    <link rel="stylesheet" href="/assets/tokens.css" />
    <link rel="stylesheet" href="/assets/palettes.css" />
    <link rel="stylesheet" href="/assets/kinetic.css" />
  </head>
```

### Persistence, Privacy & Self-Healing Guarantees

- **`localStorage` only (zero cookies):** Persists under `${storagePrefix}-theme` (default `ks-theme`) and `${storagePrefix}-palette` (default `ks-palette`). Avoids cookie banners and CDN cache-key fragmentation.
- **Private-browsing / blocked-storage fallback:** All `localStorage` calls are wrapped in `try/catch` and mirrored in module-scoped `Map` caches (`memoryThemeByKey`, `memoryPaletteByKey`), so toggling themes still works seamlessly even when storage throws `SecurityError`.
- **Corrupt-value self-healing:** If `ks-palette` holds an unknown or removed palette ID (e.g., after narrowing `allowedPalettes`), both the inline bootstrap script and `readStoredPaletteOverride()` immediately delete the invalid key from `localStorage` and fall back cleanly to `data-default-palette`.
- **Safe inline JSON escaping:** `safeInlineJson()` escapes `<` (`\u003c`), `\u2028`, and `\u2029` so `<script>` injection cannot break out of inline tags.

---

## 6. Runtime Synchronization (`installAppearancePersistence`)

Call `installAppearancePersistence()` once on client boot; it returns a cleanup function that disconnects every observer and event listener:

```js
import { installAppearancePersistence } from "./assets/theme-bootstrap.js";

const stopPersistence = installAppearancePersistence({
  storagePrefix: "ks",
  watchDom: true,
});
```

It guards four real-world edge cases automatically:

1. **SPA / SSR HTML-Diffing Protection (`MutationObserver`):** Watches `document.documentElement` (`data-theme`, `data-resolved-theme`, `data-palette`, `data-default-palette`, `style`). If a client router morphs `<html>` back to SSR attributes on navigation, the observer immediately re-applies the visitor's theme/palette (skipping writes when values already match to avoid infinite loops) and dispatches `ks-appearance-change` when `data-default-palette` changes across routes.
2. **Live OS Color-Scheme Switches:** Subscribes to `window.matchMedia("(prefers-color-scheme: dark)")` `change` events so `data-resolved-theme` updates live when `data-theme="system"`.
3. **Cross-Tab Synchronization (`storage` event):** Listens to `window` `storage` events for `ks-theme`, `ks-palette`, and `localStorage.clear()` (`event.key === null`), updating in-memory caches and syncing the document immediately.
4. **Browser Back/Forward Cache (`pageshow`):** Re-syncs on `window` `pageshow` so bfcache-restored tabs reflect appearance changes made on another route.

### Event & Public API Summary (`assets/theme-bootstrap.js`)

Every state mutation dispatches a `CustomEvent` named `ks-appearance-change` (`APPEARANCE_CHANGE_EVENT`) on `window` with:
```js
{ theme, resolvedTheme, palette, defaultPalette, isOverride, previewing }
```

| Export | Signature / Purpose |
| --- | --- |
| `PALETTES`, `PALETTE_IDS`, `DEFAULT_SITE_PALETTE` | Frozen metadata array (`{ id, num, name, pattern, detail, effect, spec, stops, lightAccent, darkAccent }`) and default `"cedar-smoke"`. |
| `applyTheme(pref, storagePrefix?)` | Persists `"light" \| "dark" \| "system"`, updates `<html>`, broadcasts `ks-appearance-change`. |
| `applyPalette(paletteId, storagePrefix?)` | Commits visitor override, clears any live preview, updates `<html>`, broadcasts event. Passing `null`/`undefined` resets to default. |
| `resetPaletteToDefault(storagePrefix?)` | Deletes stored override and preview, restoring `<html data-default-palette>`. |
| `setPreviewPalette(paletteId, storagePrefix?)` | Temporarily sets `data-palette` on `<html>` **without writing `localStorage`** (pass `null` to restore committed palette). |
| `resolveEffectivePalette(storagePrefix?)` | Returns `{ palette, defaultPalette, isOverride, previewing }`. |
| `paletteOrbGradient(paletteOrId)` | Builds `linear-gradient(135deg, s0 0%, s1 28%, s2 54%, s3 78%, s4 100%)` for orbs/swatches. |
| `getPaletteMeta`, `isPaletteId`, `normalizePaletteId`, `normalizeTheme`, `resolveTheme`, `readStoredTheme`, `readStoredPaletteOverride` | Validation and lookup helpers. |

---

## 7. Appearance Switcher UI Anatomy & Accessibility Contract

### Desktop Unified Appearance Pill (`.appearance-control` > `.appearance-pill`)

Houses the 3-way Light / Dark / System segmented control and the circular palette orb trigger inside a single `40px`-tall capsule (`border-radius: 999px; padding: 3px; gap: 3px; border: 1px solid var(--rule-strong); background: color-mix(in srgb, var(--surface) 84%, var(--chip-bg)); box-shadow: inset 0 1px 2px rgba(11, 12, 16, 0.07);`):

- **Theme Segmented Control (`.theme-switcher`):**
  - Geometry: `108px × 32px` 3-column grid (`grid-template-columns: repeat(3, 1fr)`).
  - Sliding thumb (`.theme-thumb`): `width: calc(100% / 3)`, positioned by `transform: translateX(calc(var(--theme-idx, 2) * 100%))` (`0` = Light, `1` = Dark, `2` = System) with `transition: transform 0.36s var(--spring-ease)`.
  - ARIA & Roving `tabIndex`:
    - Container: `role="radiogroup" aria-label="Color theme"`
    - Each option `<button type="button">`: `role="radio"`, `aria-checked="true" | "false"`, roving `tabIndex={selected ? 0 : -1}`, `aria-label="Light theme"` (plus `<span class="sr-only">` label and `15×15px` `aria-hidden="true"` Sun / Moon / Monitor SVG).
    - Keyboard: `ArrowRight`/`ArrowDown` wraps forward, `ArrowLeft`/`ArrowUp` wraps backward, `Home`/`End` jumps to first/last, calling `applyTheme()` and immediately focusing the newly selected radio button.
- **Divider (`.appearance-divider`):** `1px × 18px`, `background: var(--rule-strong)`.
- **Palette Orb Trigger (`.palette-trigger`):**
  - Geometry: `32×32px` button with invisible hit expansion `::after { content: ""; position: absolute; inset: -4px; }`, containing a `20×20px` circular `.palette-orb` styled with `background: paletteOrbGradient(activePalette)`.
  - Override indicator: when `isOverride` is `true`, render a `6×6px` `.palette-override-dot` (`background: var(--cobalt); box-shadow: 0 0 0 1.5px var(--surface)`) at `top: 3px; right: 3px`.
  - ARIA: `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls="palette-popover"`, `aria-label="Color palette: <Name>"`.
- **Coarse-Pointer Touch Upgrade (`@media (pointer: coarse)`):** Expands `.appearance-pill` to `min-height: 48px`, `.theme-switcher` to `132px × 44px`, and `.theme-option` / `.palette-trigger` / `.palette-reset-btn` / `.palette-close-btn` to `44×44px` minimum tap targets.

### Desktop 3-Column Palette Popover (`.palette-popover`)

- **Container:** `position: absolute; top: calc(100% + 0.65rem); right: 0; z-index: 90; width: min(560px, calc(100vw - 2rem)); max-height: min(72vh, 520px); overflow-y: auto; overscroll-behavior: contain; padding: 0.9rem; border-radius: 20px;` with `role="dialog" aria-label="Choose color palette"`.
- **Header (`.palette-popover-head`):** Displays title (`Palette`), live active readout (`02 · Cedar smoke · flow lines`), conditional `Reset to default` pill button (`isOverride`), and `30×30px` close button.
- **Grid (`.palette-popover-grid`):** `grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.5rem;` (collapses to `2` columns at `<= 560px`).
- **Palette Cards (`.palette-card`):** `border-radius: 12px; padding: 0.5rem;` containing:
  1. `.palette-swatches`: `height: 18px; border-radius: 7px;` flex bar of all 5 `.palette-stop` swatches
  2. `.palette-card-title`: monospace `.palette-num` (`0.7rem`) + display `.palette-name` (`0.8rem`, weight `600`)
  3. `.palette-card-meta`: `.palette-effect` (`0.71rem`) + conditional `.palette-default-badge` (`Default`, uppercase `0.64rem`)
- **2D Roving Keyboard Navigation & Dismissal:**
  - Opening focuses the currently active `[data-palette-option]` card.
  - `ArrowLeft` / `ArrowRight` step by `1` (wrapping); `ArrowUp` / `ArrowDown` measure live `getComputedStyle(grid).gridTemplateColumns` column count so vertical arrows work in both 3-col and 2-col layouts; `Home` / `End` jump to `00` / `20`.
  - `Escape` closes the popover and restores focus to `.palette-trigger`. Outside `pointerdown`, `focusout` leaving the control, and viewport resize `<= 768px` close cleanly.
- **Live Preview Wiring (`setPreviewPalette`):**
  - On card `pointerenter` or keyboard `focus`, call `setPreviewPalette(p.id)` so the page repaints live without touching `localStorage`.
  - On grid `pointerleave` or popover close without selection, call `setPreviewPalette(null)` to restore the committed palette.
  - On card `click`, call `applyPalette(p.id)` (which commits to storage and automatically clears preview) and announce `"Palette set to <Name>."` to `#a11y-announcer`.

### Mobile Drawer Palette Accordion (`<= 768px`)

Below `768px`, the desktop popover is replaced by an expandable accordion inside the push-down `.mobile-nav-drawer`:

- **Toggle Row (`.mobile-palette-toggle`):** Full-width `min-height: 48px; border-radius: 12px;` button with `aria-expanded` and `aria-controls="mobile-palette-panel"`. Shows `Palette` on the left and a compact `56×14px` `.palette-swatches.is-mini` strip + truncated palette name (`max-width: 9rem`) + chevron (`rotate(180deg)` when `.is-open`) on the right.
- **Panel (`.mobile-palette-panel`):** Conditional `44px`-tall `.mobile-palette-reset` button (when `isOverride`) above a 2-column `.mobile-palette-grid` (`grid-template-columns: repeat(2, minmax(0, 1fr)); max-height: min(46vh, 320px); overflow-y: auto; overscroll-behavior: contain;`) reusing the exact `.palette-card` styling.
- **Drawer `inert` Sync:** When the mobile drawer is closed, the drawer sets `inert` and `aria-hidden="true"` so accordion buttons cannot trap keyboard focus.
