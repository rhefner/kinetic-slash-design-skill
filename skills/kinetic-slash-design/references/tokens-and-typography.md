# Tokens, Typography, Radii, Elevation & Spatial Scale

Complete technical reference for all CSS custom properties in `assets/tokens.css`, semantic `color-mix()` conventions, fluid typography, print sheet rules, radii, shadows, container measures, vertical rhythm, and `z-index` layering.

---

## 1. Houdini `@property` Registration

Registered at the top of `assets/tokens.css` so CSS can interpolate custom gradient coordinates smoothly inside `@keyframes aurora-drift`:

```css
@property --aurora-angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 132deg;
}

@property --aurora-pos {
  syntax: "<percentage>";
  inherits: false;
  initial-value: 32%;
}
```

---

## 2. Complete Baseline Token Inventory (`assets/tokens.css`)

Baseline values represent the default **`00` Midnight Cobalt** theme. Light values apply on `:root, :root[data-theme="light"]`; Dark values apply on `:root[data-resolved-theme="dark"], :root[data-theme="dark"]` and inside `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }` for zero-JS OS dark-mode support.

### Surfaces & Chrome

| Token | Light Mode | Dark Mode | Role |
| --- | --- | --- | --- |
| `color-scheme` | `light` (bare `:root`: `light dark`) | `dark` | Native scrollbars, inputs, form chrome |
| `--bg` | `#FAFAFC` | `#0B0C10` | Primary gallery canvas |
| `--surface` | `#FFFFFF` | `#121520` | Elevated card, pill, and dialog surface |
| `--header-bg` | `rgba(250, 250, 252, 0.94)` | `rgba(11, 12, 16, 0.92)` | Translucent sticky header (`backdrop-filter: blur(16px)`) |
| `--chip-bg` | `#FAFAFC` | `rgba(244, 245, 248, 0.06)` | Secondary pill, tag, and media placeholder surface |

### Text Hierarchy

| Token | Light Mode | Dark Mode | Role |
| --- | --- | --- | --- |
| `--ink` | `#0B0C10` | `#F4F5F8` | Primary headlines, wordmark, active labels |
| `--ink-body` | `#1E222D` | `#D6DBE8` | Long-form prose and bullet body copy |
| `--muted` | `#5A6273` | `#9EA6BA` | Secondary captions, metadata, dates, descriptions |
| `--on-accent` | `#FAFAFC` | `#FAFAFC` | Foreground text over `--cobalt-fill` surfaces |
| `--on-accent-muted` | `#DBEAFE` | `#DBEAFE` | Secondary italic/meta text over `--cobalt-fill` surfaces |

### Brand, Accents & Kinetic Wipes

| Token | Light Mode | Dark Mode | Role |
| --- | --- | --- | --- |
| `--cobalt` | `#1E3AFF` | `#6D8CFF` | Primary accent ink (links, italic serif highlights, `:focus-visible`) |
| `--cobalt-fill` | `#1E3AFF` | `#1E3AFF` | Solid fill for ink-wipe curtains, `::selection`, copied states |
| `--cobalt-on-dark` | `#60A5FA` | `#60A5FA` | High-legibility accent on dark substrates |
| `--logo-slash-header` | `#1E3AFF` | `#60A5FA` | Header Open-Slash SVG fill |
| `--logo-slash` | `var(--logo-slash-header)` | `var(--logo-slash-header)` | Active slash + wordmark dot fill |
| `--logo-slash-glow` | `none` | `drop-shadow(0 0 10px rgba(96, 165, 250, 0.45))` | Subtle glow on `.logo-slash` in Dark mode |
| `--scroll-mid` | `#6D8CFF` | `#6D8CFF` | Scroll reading thread midpoint (`65%`) |
| `--scroll-end` | `#00C2FF` | `#00C2FF` | Scroll reading thread endpoint (`100%`) |
| `--oss-wipe-bg` | `linear-gradient(90deg, rgba(30, 58, 255, 0.34) 0%, rgba(30, 58, 255, 0.14) 55%, rgba(96, 165, 250, 0.05) 100%)` | Same gradient | Soft left-to-right wash on tonal-chapter ledger rows |
| `--oss-hover-ink` | `#1E3AFF` | `#FFFFFF` | Row title ink on `.oss-link:hover` |

### Borders & Hairline Rules

| Token | Light Mode | Dark Mode | Role |
| --- | --- | --- | --- |
| `--rule` | `#E3E6EE` | `rgba(244, 245, 248, 0.13)` | Architectural `1px` section/row dividers |
| `--rule-strong` | `#CFD4E2` | `rgba(244, 245, 248, 0.24)` | Interactive control borders, pills, inputs, popovers |
| `--chapter-border` | `#E3E6EE` | `rgba(244, 245, 248, 0.11)` | Top hairline border of `.dark-chapter` |
| `--footer-rule` | `#DDE2EE` | `rgba(244, 245, 248, 0.14)` | Top hairline border of `.site-footer` |

### Theme Switcher Control

| Token | Light Mode | Dark Mode | Role |
| --- | --- | --- | --- |
| `--theme-thumb-bg` | `#0B0C10` | `#F4F5F8` | Sliding active segmented-control pill |
| `--theme-thumb-ink` | `#FAFAFC` | `#0B0C10` | Active option icon color |
| `--theme-thumb-shadow` | `0 2px 6px rgba(11, 12, 16, 0.22)` | `0 0 14px rgba(96, 165, 250, 0.44), 0 2px 6px rgba(0, 0, 0, 0.45)` | Active thumb depth & dark halo |

### Tonal Feature Chapter & Footer

In Light mode, `--dark-*` resolves to **soft tinted paper** (never harsh black) so chapters stay cohesive across all 21 palettes. In Dark mode, it resolves to deep elevated obsidian.

| Token | Light Mode | Dark Mode | Role |
| --- | --- | --- | --- |
| `--dark-bg` | `#F2F4F9` | `#131620` | Feature chapter backdrop |
| `--dark-surface` | `#FFFFFF` | `#191D2B` | Elevated card inside tonal chapter |
| `--dark-panel` | `#FFFFFF` | `rgba(244, 245, 248, 0.04)` | Translucent `.world-panel` fill |
| `--dark-panel-hover` | `#FFFFFF` | `rgba(250, 250, 252, 0.065)` | `.world-panel:hover` fill |
| `--dark-panel-hover-border` | `rgba(30, 58, 255, 0.34)` | `rgba(96, 165, 250, 0.36)` | `.world-panel:hover` border |
| `--dark-ink` | `#0B0C10` | `#F4F5F8` | Chapter & footer primary ink |
| `--dark-body` | `#1E222D` | `#DFE4F2` | Chapter prose ink |
| `--dark-muted` | `#5A6273` | `#A2ACC4` | Chapter & footer secondary ink |
| `--dark-accent` | `#1E3AFF` | `#D7E3FF` | Chapter display italic accent |
| `--dark-accent-soft` | `#1E3AFF` | `#93C5FD` | Panel subtitle italic accent |
| `--dark-rule` | `#DDE2EE` | `rgba(244, 245, 248, 0.14)` | Hairlines inside tonal chapter |
| `--dark-token-bg` | `rgba(30, 58, 255, 0.05)` | `rgba(250, 250, 252, 0.05)` | Tech/tag pill fill inside chapter |
| `--dark-token-border` | `rgba(30, 58, 255, 0.18)` | `rgba(250, 250, 252, 0.16)` | Tech/tag pill border |
| `--dark-token-hover-bg` | `rgba(30, 58, 255, 0.12)` | `rgba(30, 58, 255, 0.24)` | Tech/tag pill hover fill |
| `--dark-token-hover-border` | `rgba(30, 58, 255, 0.42)` | `rgba(96, 165, 250, 0.58)` | Tech/tag pill hover border |
| `--dark-aurora-opacity` | `calc(0.16 * var(--ks-aurora-scale, 1))` | `calc(0.72 * var(--ks-aurora-scale, 1))` | `.lab-aurora` overall opacity |
| `--footer-bg` | `#F2F4F9` | `#07080C` | `.site-footer` background |

### Aurora & Surface Texture

| Token | Light Mode | Dark Mode | Role |
| --- | --- | --- | --- |
| `--aurora-c1` | `30, 58, 255` | `30, 58, 255` | Unwrapped RGB triplet for primary aurora glow (`--p-g2` on palettes) |
| `--aurora-c2` | `0, 198, 255` | `0, 198, 255` | Unwrapped RGB triplet for pointer spotlight & mid linear stop (`--p-g3`) |
| `--aurora-c3` | `116, 75, 255` | `116, 75, 255` | Unwrapped RGB triplet for secondary drifting halo (`--p-g4`) |
| `--aurora-c4` | `112, 72, 255` | `112, 72, 255` | Unwrapped RGB triplet for terminal linear wash (`--p-g1`) |
| `--aurora-fade-rgb` | `11, 12, 16` | `11, 12, 16` | Zero-alpha edge fade target (`--p-bg-rgb` on palettes) |
| `--aurora-a1` | `0.42` | `0.42` | Pointer spotlight radial alpha (`0.42` light / `0.52` dark on palettes) |
| `--aurora-a2` | `0.76` | `0.76` | Primary drifting radial core alpha (`0.56` light / `0.82` dark on palettes) |
| `--aurora-a3` | `0.34` | `0.34` | Secondary drifting radial halo alpha (`0.28` light / `0.36` dark on palettes) |
| `--aurora-a4` | `0.46` | `0.46` | Linear wash start stop alpha (`0.38` light / `0.64` dark on palettes) |
| `--aurora-a5` | `0.22` | `0.22` | Linear wash middle stop alpha (`0.32` light / `0.45` dark on palettes) |
| `--aurora-a6` | `0.36` | `0.36` | Linear wash end stop alpha (`0.28` light / `0.42` dark on palettes) |
| `--hero-wash` | `none` *(overridden by palettes `01`–`20`)* | `none` | Radial tint rendered on `.hero::before` |
| `--palette-texture` | `none` *(overridden by palettes `01`–`20`)* | `none` | Repeating CSS gradient or inline SVG tile |
| `--hero-texture-opacity` | `0` *(palettes `01`–`20`: `calc(0.5 * var(--ks-texture-scale, 1))`)* | `0` *(palettes `01`–`20`: `calc(0.65 * var(--ks-texture-scale, 1))`)* | Opacity of `.hero::after` |

### Gravity Constellation (`assets/gravity-field.js`)

| Token | Light Mode | Dark Mode |
| --- | --- | --- |
| `--grav-star-idle` | `rgba(30, 58, 255, 0.36)` | `#6366F1` |
| `--grav-star-mid` | `rgba(30, 58, 255, 0.64)` | `#38BDF8` |
| `--grav-star-hot` | `#1E3AFF` | `#EFF8FF` |
| `--grav-star-glow-idle` | `rgba(30, 58, 255, 0.16)` | `rgba(99, 102, 241, 0.58)` |
| `--grav-star-glow-hot` | `rgba(30, 58, 255, 0.32)` | `rgba(125, 211, 252, 0.85)` |
| `--grav-line-soft` | `rgba(30, 58, 255, 0.18)` | `#60A5FA` |
| `--grav-line-hot` | `rgba(30, 58, 255, 0.48)` | `#BAE6FD` |
| `--grav-well-glow` | `radial-gradient(circle, rgba(30, 58, 255, 0.1) 0%, rgba(59, 130, 246, 0.04) 45%, transparent 72%)` | `radial-gradient(circle, rgba(56, 189, 248, 0.2) 0%, rgba(30, 58, 255, 0.11) 42%, transparent 72%)` |
| `--grav-shockwave` | `rgba(30, 58, 255, 0.46)` | `rgba(125, 211, 252, 0.92)` |
| `--grav-shockwave-glow` | `rgba(30, 58, 255, 0.18)` | `rgba(56, 189, 248, 0.55)` |

### Layout, Motion & Customization Knobs

| Token / Property | Value | Role |
| --- | --- | --- |
| `--font-display` | `"Bricolage Grotesque", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` | Headlines, titles, wordmark, bold UI labels |
| `--font-serif` | `"Instrument Serif", Georgia, "Times New Roman", serif` | Italic editorial accent phrases & subtitles |
| `--font-body` | `"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` | Body copy, navigation, controls, metadata |
| `--ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Primary deceleration curve across all UI motion |
| `--spring-ease` | `linear(0, 0.014, 0.056 2.4%, 0.214 5.8%, 0.545 12.6%, 0.748 18.2%, 0.884 23.8%, 0.964 29.6%, 1.007 35.8%, 1.021 42.8%, 1.016 51.4%, 1.004 65.2%, 1)` | Underdamped physical spring for `.theme-thumb` |
| `--gutter` | `clamp(1.25rem, 4vw, 4rem)` | Horizontal page container padding |
| `--max-w` | `1440px` | Outer `.container` max width |
| `interpolate-size` | `allow-keywords` | Enables pure-CSS `height: auto` / `<details>` transitions |
| `--ks-texture-scale` | `1` *(override: `0`, `0.45`, `1`, `1.25`–`1.35`)* | Global multiplier for `--hero-texture-opacity` |
| `--ks-aurora-scale` | `1` *(override: `0`, `0.5`, `1`)* | Global multiplier for `--dark-aurora-opacity` |
| `--ks-vt-leave` / `--ks-vt-enter` | `0.28s` / `0.44s` *(Level 1: `0.14s` / `0.18s`; Level 0: `0.01ms`)* | View Transition stage exit/enter durations (`kinetic.css`) |
| `--ks-wipe-bg` | `var(--cobalt-fill)` *(opt-in local override)* | Curtain fill for generic `.ks-wipe-row` / `[data-ink-wipe-surface]` |

### Semantic Status Beacons, Prose Callouts & Highlights

Status colors remain hue-consistent across all 21 palettes so operational state and editorial callouts stay immediately legible:

| Pattern | Light Mode | Dark Mode | Notes |
| --- | --- | --- | --- |
| `.status-dot.is-ok` | `#16A34A` | `#16A34A` | Pulsing `::after` ring (`status-dot-pulse 2.4s ease-out infinite`, `scale(1) -> scale(2.35)`) |
| `.status-dot.is-amber` | `#D97706` | `#F59E0B` | Pulsing `::after` ring |
| `.status-dot.is-muted` | `var(--muted)` | `var(--muted)` | Static (no pulse) |
| `.status-dot.is-paused` | `#C23B52` | `#FB7185` | Static (no pulse) |
| `.prose-callout` (`note`) | Border `color-mix(in srgb, var(--cobalt) 32%, var(--rule))` · Left `3.5px solid var(--cobalt)` · Fill `color-mix(in srgb, var(--cobalt) 7%, var(--surface))` | Same (auto-adapts via tokens) | Default editorial note |
| `.prose-callout.is-tip` | Border `rgba(22, 163, 74, 0.34)` · Left `#16A34A` · Fill `color-mix(in srgb, #16A34A 9%, var(--surface))` | Border `rgba(74, 222, 128, 0.32)` · Left `#4ADE80` · Fill `rgba(34, 197, 94, 0.12)` | Positive / tip callout |
| `.prose-callout.is-warn` | Border `rgba(217, 119, 6, 0.38)` · Left `#D97706` · Fill `color-mix(in srgb, #D97706 10%, var(--surface))` | Border `rgba(251, 191, 36, 0.34)` · Left `#FBBF24` · Fill `rgba(245, 158, 11, 0.13)` | Warning / caveat callout |
| `.prose mark` | `color-mix(in srgb, var(--cobalt) 18%, transparent)` | `color-mix(in srgb, var(--cobalt) 28%, transparent)` | Inline editorial highlight (`border-radius: 5px`, `padding: 0.08em 0.32em`) |
| `mark.search-hl` | `rgba(245, 180, 50, 0.28)` + `inset 0 0 0 1px rgba(251, 191, 36, 0.32)` | Same amber highlight | Full-site search snippet match |

---

## 3. `color-mix(in srgb, ...)` Derivation Conventions

Instead of bloating `:root` with dozens of hover/tint tokens for each of the 21 palettes, components derive interactive tints and translucent chrome dynamically via `color-mix(in srgb, ...)`:

| Use Case | Exact Formula | Where Applied |
| --- | --- | --- |
| **Elevated popover & dialog surfaces** | `color-mix(in srgb, var(--surface) 96%, var(--bg))` (or `97%`) | `.palette-popover`, `.contact-dialog-surface`, `.cmdk-shell` |
| **Translucent pill tracks** | `color-mix(in srgb, var(--surface) 84%, var(--chip-bg))` (`88%` mobile) | `.appearance-pill`, `.cmdk-trigger`, `.cmdk-mobile-trigger` |
| **Status beacon pill surface** | `color-mix(in srgb, var(--surface) 90%, var(--bg))` | `.status-beacon` |
| **Glass strip over hero canvas** | `color-mix(in srgb, var(--bg) 78%, transparent)` | `.identity-strip` (`+ backdrop-filter: blur(6px)`) |
| **Subtle accent hover / active surface** | `color-mix(in srgb, var(--cobalt) 6%..10%, var(--surface))` | `6%` beacon hover · `7%` note callout / active TOC · `8%` `Cmd+K` / mobile nav hover · `9%` active palette/result card · `10%` icon hover, badges, selected `Cmd+K` row |
| **Stronger accent chip / copied state** | `color-mix(in srgb, var(--cobalt) 11%..14%, var(--surface))` | `11%` `.cmdk-badge.is-accent` · `12%` (over `transparent`) `.palette-trigger:hover` · `14%` `.header-icon-btn.is-copied` |
| **Accent-tinted hairline border** | `color-mix(in srgb, var(--cobalt) 30%..40%, var(--rule \| var(--rule-strong) \| transparent))` | `32%` keycap hover & note callout · `35%–38%` badges & active tags · `40%` underline tint · `55%` draft banner border |
| **Active selection ring** | `0 0 0 1px color-mix(in srgb, var(--cobalt) 45%, transparent)` | `.palette-card.is-active` |
| **Input focus halo** | `0 0 0 3px color-mix(in srgb, var(--cobalt) 22%, transparent)` | `.search-hero-input:focus-visible` |
| **Micro-contrast ink hairline** | `color-mix(in srgb, var(--ink) 4%..14%, transparent)` | `4%` dialog outer rim · `12%` palette swatch frame · `14%` `Cmd+K` swatch frame |

---

## 4. Typography Specification

### Google Fonts Import & Weights

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=Instrument+Serif:ital@0;1&display=swap"
/>
```

- **Bricolage Grotesque:** Optical size `12..96`, weights `400, 500, 600, 700, 800`
- **Instrument Serif:** Regular (`0`) and Italic (`1`), weight `400`
- **DM Sans:** Optical size `9..40`, upright `400, 500, 600` + italic `400`
- **OS Monospace (zero network cost):** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`

### Global Rendering Properties (`html` & `body`)

```css
html {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

body {
  font-family: var(--font-body);
  font-size: 1rem;
  line-height: 1.6;
}
```

### Complete Fluid `clamp()` Type Scale

| Typographic Role | Selector(s) | Font Family | Weight / Style | Size | Line Height | Tracking | Color |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Hero serif accent** | `.hero-serif` | `--font-serif` | `400 italic` | `clamp(2.85rem, 7.8vw, 7.6rem)` | `0.92` | `-0.022em` | `--ink` (`.hero-serif-accent`: `--cobalt`) |
| **Hero display line** | `.hero-word` | `--font-display` | `700` | `clamp(2.25rem, 6.2vw, 6rem)` | `0.95` | `-0.045em` | `--ink` |
| **Chapter italic display** | `.chapter-headline em` | `--font-serif` | `400 italic` | `clamp(2.65rem, 6.2vw, 5.75rem)` | `0.95` | `-0.02em` | `--dark-accent` |
| **Chapter display headline** | `.chapter-headline` | `--font-display` | `700` | `clamp(2.35rem, 5.4vw, 5rem)` | `0.96` | `-0.04em` | `--dark-ink` |
| **Major masthead title (CV)** | `.cv-title` | `--font-display` | `800` | `clamp(2.5rem, 6vw, 5.2rem)` | `0.94` | `-0.044em` | `--ink` |
| **Subpage masthead title** | `.page-title` | `--font-display` | `800` | `clamp(2.4rem, 5.4vw, 4.6rem)` | `0.96` | `-0.042em` | `--ink` |
| **Section title** | `.section-title` | `--font-display` | `700` | `clamp(2.15rem, 4.6vw, 4rem)` | `0.96` | `-0.04em` | `--ink` |
| **Article title** | `.article-title` | `--font-display` | `800` | `clamp(2.1rem, 4.6vw, 3.8rem)` | `1.02` | `-0.04em` | `--ink` |
| **Band invitation headline** | `.cv-invite-title` | `--font-display` | `700` | `clamp(2rem, 4.5vw, 3.8rem)` | `0.98` | `-0.04em` | `--ink` |
| **Timeline / role company** | `.role-company` | `--font-display` | `700` | `clamp(1.45rem, 3vw, 2.85rem)` | `1.04` | `-0.035em` | `--ink` |
| **Invitation italic span** | `.cv-invite-span` | `--font-serif` | `400 italic` | `clamp(1.4rem, 2.5vw, 2.15rem)` | `1.15` | `0` | `--cobalt` |
| **Feature panel title** | `.world-title` | `--font-display` | `700` | `clamp(1.5rem, 2.3vw, 2.05rem)` | `1.08` | `-0.03em` | `--dark-ink` (`em`: `--font-serif` italic `--dark-accent-soft`) |
| **CV italic subtitle** | `.cv-subtitle` | `--font-serif` | `400 italic` | `clamp(1.42rem, 2.5vw, 2rem)` | `1.15` | `0` | `--cobalt` |
| **OSS / project row title** | `.oss-name` | `--font-display` | `600` | `clamp(1.26rem, 2.15vw, 1.95rem)` | `1.12` | `-0.03em` | `--dark-ink` |
| **Subpage italic subtitle** | `.page-subtitle` | `--font-serif` | `400 italic` | `clamp(1.3rem, 2.2vw, 1.85rem)` | `1.2` | `0` | `--muted` |
| **Section italic aside** | `.section-aside` | `--font-serif` | `400 italic` | `clamp(1.22rem, 2vw, 1.65rem)` | `1.2` | `0` | `--muted` |
| **Curated ledger row title** | `.find-title` | `--font-display` | `600` | `clamp(1.16rem, 1.85vw, 1.56rem)` | `1.16` | `-0.028em` | `--ink` |
| **Entry card title** | `.entry-card-title` | `--font-display` | `700` | `clamp(1.22rem, 1.8vw, 1.48rem)` | `1.18` | `-0.025em` | `--ink` |
| **Brand wordmark** | `.brand-wordmark` (header / footer) | `--font-display` | `700` | `1.18rem` / `1.48rem` | `1` | `-0.04em` | `--ink` (suffix: `600`, `--muted`) |
| **Hero / Article / CV lead** | `.hero-lead`, `.article-summary`, `.cv-summary` | `--font-body` | `400` | `clamp(1.04rem, 1.32vw, 1.24rem)` | `1.60`–`1.65` | `-0.01em` | `--muted` (`.cv-summary`: `--ink-body`) |
| **Long-form prose** | `.article-prose`, `.entry-prose` | `--font-body` | `400` | `clamp(1.02rem, 1.15vw, 1.12rem)` | `1.72` | `0` | `--ink-body` (`h2–h4`: `--font-display`, `-0.025em`, `1.2`, `margin-top: 2.1em`) |
| **Identity primary / Role bullets** | `.identity-primary`, `.role-bullets li` | `--font-display` / `--font-body` | `600` / `400` | `1.08rem` / `clamp(0.98rem, 1.08vw, 1.05rem)` | `1.3` / `1.66` | `-0.02em` / `0` | `--ink` / `--ink-body` |
| **Desktop / Mobile nav** | `.nav-link` / `.mobile-nav-link` | `--font-body` / `--font-display` | `500` / `600` | `0.95rem` (`0.91rem` @ 769–980px) / `1.08rem` | `1.2` | `-0.01em` / `-0.02em` | `--ink` (active/hover: `--cobalt`) |
| **Pill CTA & role title** | `.pill-btn`, `.role-title` | `--font-body` | `500` / `400` | `0.92rem` / `clamp(0.95rem, 1.15vw, 1.06rem)` | `1.35` | `-0.01em` | `--ink` / `--muted` |
| **Micro-labels, badges, keycaps** | `.article-toc-heading`, `.cmdk-group-label`, `.palette-num`, `.cmdk-trigger-kbd`, `.palette-default-badge` | OS monospace / `--font-body` | `600`–`700` | `0.64rem`–`0.78rem` | `1`–`1.4` | `0.02em`–`0.09em` | `--muted` or `--cobalt` |

### Uppercase Micro-Label Rules

- **Permitted strictly on compact structural chrome:** TOC heading (`0.72rem`, `0.09em` tracking, mono 700), mobile TOC `<summary>` (`0.76rem`, `0.08em`), `Cmd+K` group headers & badges (`0.08em` / `0.02em`), telemetry chart labels (`0.06em–0.08em`), and the `.palette-default-badge` (`0.64rem`, `0.02em`).
- **Forbidden on:** page titles, section titles, navigation links, card titles, hero eyebrows, or button CTAs (keep sentence/title case).

### `font-variant-numeric: tabular-nums` Rules

Always set `font-variant-numeric: tabular-nums` on every vertically stacked or dynamically updating numerical value so columns never jitter:
- Timeline & education dates (`.role-dates`, `.edu-when`)
- Pagination indicators and tag counts (`.finds-page-status`, tag pill count badges)
- Telemetry metrics, uptime figures, and sparkline readouts (`.lab-telemetry-strip`, `.telemetry-metric`)
- Reading-time estimates and palette index numbers (`.entry-card-reading`, `.palette-num`)

### Code Block & Blockquote Styling

```css
.article-prose pre,
.entry-prose pre {
  padding: 1rem 1.2rem;
  border-radius: 14px;
  border: 1px solid var(--rule);
  background: var(--surface);
  overflow-x: auto;
  font-size: 0.9rem;
}

.prose-code-wrap {
  position: relative;
  margin: 1.5rem 0;
}

.prose-code-wrap pre,
.article-prose pre.has-code-copy {
  margin: 0;
  padding-top: 2.55rem; /* clears the floating copy pill */
}

.prose-code-copy-btn {
  position: absolute;
  top: 0.55rem;
  right: 0.6rem;
  z-index: 2;
  min-height: 30px;
  padding: 0.2rem 0.68rem;
  border-radius: 999px;
  border: 1px solid var(--rule-strong);
  background: var(--bg);
  color: var(--muted);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.article-prose blockquote,
.entry-prose blockquote {
  margin: 1.5rem 0;
  padding-left: 1.2rem;
  border-left: 2.5px solid var(--cobalt);
  color: var(--muted);
}
```

### `@media print` Monochrome Sheet Overrides

Printing collapses the site into a clean, ink-efficient black-on-white editorial sheet (especially tuned for CV / long-form pages):

- **Page box:** `@page { margin: 0.55in; }`
- **Forced monochrome tokens** (overrides both Light and Dark themes):
  ```css
  :root, :root[data-theme="dark"], :root[data-theme="light"] {
    color-scheme: light !important;
    --bg: #FFFFFF !important;
    --surface: #FFFFFF !important;
    --ink: #111111 !important;
    --ink-body: #111111 !important;
    --muted: #333333 !important;
    --cobalt: #111111 !important;
    --rule: #CCCCCC !important;
  }
  ```
- **Print base scale:** `font-size: 9.6pt; line-height: 1.42;` (`scrollbar-gutter: auto`, `display: block`, `.container { max-width: none; padding-inline: 0; }`).
- **Hidden interactive chrome:** `.scroll-thread`, `.site-header`, `.appearance-control`, `.theme-switcher`, `.palette-popover`, `.mobile-menu-btn`, `.mobile-nav-drawer`, `.contact-dialog`, `.cmdk-trigger`, `.cmdk-dialog`, `.action-cluster`, `.cv-controls`, `.role-plus`, `.site-footer`, `.skip-link`, `.status-beacon`, `.gravity-backdrop`.
- **Print-only masthead:** `.print-header` switches to `display: block !important` (`border-bottom: 1.5pt solid #111111`, `.print-name` `19pt` display 700, `.print-sub` `10pt`, `.print-contact` `8.8pt` flex row).
- **Forced disclosure expansion & pagination hygiene:** `.role-panel { grid-template-rows: 1fr !important; visibility: visible !important; }`, `.role-body { opacity: 1 !important; transform: none !important; }`, `.role-item`, `.skill-group`, and `.edu-item` set `break-inside: avoid;`; skill pill tags flatten to comma-separated inline text via `.skill-tag::after { content: ","; }`.

---

## 5. Radii Scale

| Radius | Role & Components |
| --- | --- |
| `4px` | `:focus-visible` outlines |
| `5px` | Inline `<mark>` highlights (`.prose mark`, `mark.search-hl`) |
| `6px` | Keyboard shortcut keycaps (`.cmdk-trigger-kbd`, `.cmdk-kbd`) |
| `7px` | 5-stop `.palette-swatches` bars, compact `Cmd+K` swatches |
| `8px` | Telemetry metric chips, active TOC link right edge (`0 8px 8px 0`) |
| `10px`–`11px` | `Cmd+K` result rows, contact action rows |
| `12px` | `.palette-card`, mobile nav links, `.mobile-palette-toggle`, `.cmdk-mobile-trigger` |
| `14px` | Code blocks (`pre`), prose callouts, prose figures, draft banner, mobile search cards |
| `16px` | Inline prose images, mobile TOC container, `<= 640px` dialog sheets |
| `18px` | Search result cards, telemetry cards, compact feature cards |
| `20px` | `.entry-card`, `.article-cover`, `.palette-popover`, `.contact-dialog-surface`, `.cmdk-shell` |
| `22px`–`24px` | `.world-panel` (`24px`), elevated showcase containers (`22px`) |
| `26px` | `.contact-reveal-card` |
| `36px -> 0px` | `.dark-chapter` scroll-driven `view()` entry emerge animation (`kinetic.css`) |
| `50%` | Circular status dots (`.status-dot`), `.palette-orb`, `.palette-override-dot` |
| `999px` | Full pills: `.pill-btn`, `.appearance-pill`, `.theme-switcher`, `.theme-thumb`, `.cmdk-trigger`, `.status-beacon`, `.search-input`, `.skip-link`, tag/category badges |

---

## 6. Elevation & Shadow Scale

Shadows are intentionally restrained, cool-tinted (`rgba(11, 12, 16, ...)`), and reserved for floating controls, hovered cards, and modal layers — never static flat cards:

| Elevation Tier | Exact `box-shadow` | Components |
| --- | --- | --- |
| **Inset Track** | `inset 0 1px 2px rgba(11, 12, 16, 0.07)` | `.appearance-pill` |
| **Active Thumb (Light)** | `0 2px 6px rgba(11, 12, 16, 0.22)` | `.theme-thumb` (`--theme-thumb-shadow`) |
| **Active Thumb (Dark)** | `0 0 14px rgba(96, 165, 250, 0.44), 0 2px 6px rgba(0, 0, 0, 0.45)` | `.theme-thumb` (palettes substitute `var(--p-accent-rgb)`) |
| **Selection Ring** | `0 0 0 1px color-mix(in srgb, var(--cobalt) 45%, transparent)` | `.palette-card.is-active` |
| **Input Focus Halo** | `0 0 0 3px color-mix(in srgb, var(--cobalt) 22%, transparent)` | `.search-hero-input:focus-visible` |
| **Toast / Copied Pill** | `0 10px 24px -10px rgba(11, 12, 16, 0.4)` | `.contact-copied-pill` |
| **Inline Reveal Card** | `0 12px 30px -18px rgba(11, 12, 16, 0.26)` *(dark: `0 14px 36px -20px rgba(0, 0, 0, 0.7)`)* | `.contact-reveal-card` |
| **Hovered Card Lift** | `0 16px 36px -26px rgba(11, 12, 16, 0.32)` / `0 20px 44px -28px rgba(11, 12, 16, 0.34)` | `.search-result-card:hover`, `.entry-card:hover` |
| **Floating Popover** | `0 24px 60px -20px rgba(11, 12, 16, 0.42), 0 2px 10px -2px rgba(11, 12, 16, 0.14)` | `.palette-popover` |
| **Modal Dialog Surface** | `0 28px 68px -22px rgba(11, 12, 16, 0.48), 0 0 0 1px color-mix(in srgb, var(--ink) 4%, transparent)` | `.contact-dialog-surface` (`.cmdk-shell`: `-20px ... 0.5`) |
| **Media Lightbox** | `0 28px 80px -24px rgba(0, 0, 0, 0.7)` | `.article-lightbox-img` |

---

## 7. Container & Measure Limits

| Limit | Applied To |
| --- | --- |
| `1440px` (`--max-w`) | Global `.container` wrapper with `padding-inline: var(--gutter)` |
| `68rem` | `.hero-copy` headline stack |
| `58rem` | `.article-cover` wide editorial cover image |
| `54rem` / `48rem` / `44rem` | Search results shell (`54rem`), search hero / filters (`48rem`), narrow feature panels (`44rem`) |
| `68ch` | `.article-header`, `.article-prose`, `.entry-prose`, `.article-toc-mobile`, `.article-layout.has-toc` main track |
| `66ch` | `.role-bullets li` career impact lines |
| `56ch` | `.cv-summary` masthead biography |
| `48ch` | `.hero-lead` hero subheadline |
| `34ch` | `.section-note` right-aligned section annotation |
| `19ch` | `.chapter-headline` oversized display headline |

---

## 8. Fluid Vertical Rhythm Scale

Every band uses `clamp()` vertical padding so mobile viewports stay crisp and desktop viewports gain architectural calm:

| Band / Surface | Top Padding | Bottom Padding | Gap / Internal Cadence |
| --- | --- | --- | --- |
| `.hero` | `clamp(3rem, 8vh, 6rem)` | `clamp(2.8rem, 6vh, 4.5rem)` | `min-height: calc(82vh - 4.5rem)`; `.hero-content` gap `clamp(2.8rem, 6.5vh, 5.2rem)` |
| `.page-masthead` | `clamp(2.4rem, 5.8vw, 4.4rem)` | `clamp(2rem, 4.5vw, 3.2rem)` | `border-bottom: 1px solid var(--rule)` |
| `.cv-masthead` | `clamp(2.2rem, 5.5vw, 4.4rem)` | `clamp(2.8rem, 6vw, 4.6rem)` | Grid gap `clamp(2rem, 5vw, 5rem)` |
| `.article-shell` | `clamp(2.2rem, 5.5vw, 4.2rem)` | `clamp(4rem, 8vw, 6.5rem)` | Header margin-bottom `clamp(2rem, 4vw, 3rem)` |
| `.finds-band` & `.notes-band` | `clamp(3.6rem, 7.5vw, 6.2rem)` | `clamp(4.2rem, 8vw, 6.8rem)` | `.section-head` margin-bottom `clamp(2rem, 4.2vw, 3.2rem)` |
| `.lab-stage` (tonal chapter) | `clamp(4.6rem, 9.5vw, 8.2rem)` | `clamp(4rem, 8vw, 6.8rem)` | `.worlds-grid` gap `clamp(1.6rem, 3.2vw, 2.6rem)` |
| `.cv-invite-inner` | `clamp(3rem, 6vw, 5.2rem)` | `clamp(3rem, 6vw, 5.2rem)` | Grid gap `1.4rem clamp(1.5rem, 3.6vw, 3.2rem)` |
| `.career-section` / `.craft-section` / `.education-band` | `clamp(3.5rem, 7vw, 6.4rem)` | `clamp(4rem, 8vw, 6.8rem)` | `.role-trigger-inner` block padding `clamp(1.45rem, 2.8vw, 2.3rem)` |
| `.site-footer` | `clamp(3.4rem, 6.5vw, 5.2rem)` | `clamp(2.4rem, 4.5vw, 3.4rem)` | Grid gap `2rem clamp(2rem, 5vw, 4rem)` |
| `.find-inner` (ledger rows) | `clamp(1.35rem, 2.5vw, 2rem)` | `clamp(1.35rem, 2.5vw, 2rem)` | Grid gap `0.75rem clamp(1.1rem, 2.8vw, 2.4rem)` |
| `.identity-col` | `clamp(1.15rem, 2.2vw, 1.65rem)` | `clamp(1.15rem, 2.2vw, 1.65rem)` | Inline padding `clamp(1.15rem, 2.4vw, 2rem)` |

---

## 9. `z-index` Layering Stack

Keep `isolation: isolate` on `.hero`, `.lab-stage`, `.pill-btn`, `.find-row`, `.cv-invite-btn`, `.role-trigger`, and `.ks-wipe-row` so negative `z-index` curtains stay strictly contained inside their host stacking context.

| Layer | `z-index` | Elements |
| --- | --- | --- |
| **Background Washes & Curtains** | `-1` | `.hero::before` (`--hero-wash`), `.hero::after` (`--palette-texture`), `.lab-stage::before`, `.lab-aurora`, `.pill-btn::before`, `.find-row::before`, `.oss-link::before`, `.ks-wipe-row::before` |
| **Ambient Canvas & Base Thumbs** | `0` | `.gravity-backdrop`, `.theme-thumb`, `.cv-invite-btn::before`, `.role-trigger::before` |
| **Foreground Content & Stretched Links** | `1` | `.hero-content`, `.theme-option`, `.find-title::after` (stretched row hit target), `.cv-invite-inner`, `.role-trigger-inner` |
| **Nested Interactive Links & Overlays** | `2` | `.find-note a` (sits above stretched `.find-title::after`), `.prose-code-copy-btn` |
| **Lightbox Internal Close** | `3` | `.article-lightbox-close` |
| **Sticky Site Chrome** | `60` | `.site-header` (`position: sticky; top: 0`) |
| **Header Micro-Feedback** | `80` | `.contact-copied-pill` |
| **Desktop Floating Popover** | `90` | `.palette-popover` |
| **Reading Progress Thread** | `95` | `.scroll-thread` (`position: fixed; top: 0; height: 2px`) |
| **Accessibility Skip Link** | `120` | `.skip-link` (`position: fixed`) |
| **Browser Top Layer** | *Top Layer* | Native `<dialog>` elements (`.cmdk-dialog`, `.contact-dialog`, `.article-lightbox`) opened via `.showModal()` — always above all `z-index` layers with zero stacking bugs |
