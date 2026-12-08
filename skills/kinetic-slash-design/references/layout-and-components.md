# Layout & Component Architecture

Complete framework-agnostic HTML skeletons, CSS grid templates, exact measurements, interaction contracts, and responsive rules for every public layout and component in **Kinetic / Slash**.

All tokens (`--bg`, `--surface`, `--ink`, `--cobalt`, `--rule`, `--gutter`, `--max-w`, `--ease-out-expo`, `--spring-ease`, etc.) come from [assets/tokens.css](../assets/tokens.css) and [assets/palettes.css](../assets/palettes.css). Motion keyframes and ink-wipe `::before` rules come from [assets/kinetic.css](../assets/kinetic.css).

---

## 1. Document Shell & Base Grid

### Root Reset, Scroll Mechanics & Document Landmarks

Use `overflow-x: clip` (never `overflow-x: hidden`) on `html` and `body` so `position: sticky` continues working on `.site-header` and `.article-toc`.

```css
*, *::before, *::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  scroll-padding-top: 5.5rem;
  scrollbar-gutter: stable;
  overflow-x: clip;
  background-color: var(--bg);
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

body {
  margin: 0;
  padding: 0;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow-x: clip;
  font-family: var(--font-body);
  font-size: 1rem;
  line-height: 1.6;
  background-color: var(--bg);
  color: var(--ink);
}

main {
  flex: 1 0 auto;
  background-color: var(--bg);
  view-transition-name: page-stage;
}

::selection {
  background: var(--cobalt-fill);
  color: #FAFAFC;
}

img, svg {
  display: block;
  max-width: 100%;
}

a {
  color: inherit;
  text-decoration: none;
}

button {
  font: inherit;
  color: inherit;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
}

[hidden] {
  display: none !important;
}
```

### Focus Ring, Skip Link, Container & Live Announcer

```css
:focus-visible {
  outline: 2.5px solid var(--cobalt);
  outline-offset: 4px;
  border-radius: 4px;
}

[tabindex="-1"]:focus:not(:focus-visible) {
  outline: none;
}

.dark-chapter :focus-visible,
.site-footer :focus-visible {
  outline-color: var(--cobalt);
}

.skip-link {
  position: fixed;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 120;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  padding: 0.6rem 1.2rem;
  border-radius: 999px;
  background: var(--ink);
  color: var(--bg);
  font-weight: 600;
  font-size: 0.92rem;
  transform: translateY(-180%);
  transition: transform 0.25s var(--ease-out-expo);
}

.skip-link:focus {
  transform: translateY(0);
}

.container {
  width: 100%;
  max-width: var(--max-w); /* 1440px */
  margin-inline: auto;
  padding-inline: var(--gutter); /* clamp(1.25rem, 4vw, 4rem) */
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

Place `.scroll-thread`, `.skip-link`, and a single polite live region `#a11y-announcer` at the top of `<body>`:

```html
<body>
  <div class="scroll-thread" aria-hidden="true"></div>
  <a href="#main-content" class="skip-link">Skip to content</a>
  <div id="a11y-announcer" class="sr-only" aria-live="polite" aria-atomic="true"></div>

  <header class="site-header">...</header>
  <main id="main-content" tabindex="-1">...</main>
  <footer class="site-footer" id="contact">...</footer>
</body>
```

### Horizontal Divider Cadence

Kinetic / Slash relies on crisp Swiss hairlines instead of heavy card shadows:

| Surface Role | Rule Spec | Purpose |
| --- | --- | --- |
| Full-bleed section divider | `1px solid var(--rule)` | Separates bands (`.finds-band`, `.notes-band`, `.craft-section`, `.education-band`, `.now-closing`) |
| Strong editorial group bar | `1.5px solid var(--ink)` | Anchors top of `.skill-group` columns for visual hierarchy |
| Tonal chapter / footer rule | `1px solid var(--chapter-border)` / `var(--dark-rule)` / `var(--footer-rule)` | Adapts cleanly across Light paper tint and Dark ink surfaces |
| Masthead-adjacent suppression | `.page-masthead + .finds-band { border-top: 0; padding-top: 0; }` & `.page-masthead + .notes-band { border-top: 0; }` | Prevents double `1px` hairlines directly below `.page-masthead`'s bottom border |

### Core Desktop Grid Template Summary

| Component | Desktop `grid-template-columns` | Collapse Breakpoint |
| --- | --- | --- |
| `.identity-strip` | `minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.25fr)` | `<= 960px` -> `1fr` |
| `.find-inner` | `7.5rem minmax(0, 1.15fr) minmax(0, 1.45fr) 11.5rem` | `<= 960px` -> `auto minmax(0, 1fr)` (2-row stack) |
| `.finds-pagination` | `minmax(0, 1fr) auto minmax(0, 1fr)` | Always 3-col (tightens gap at `<= 600px`) |
| `.entries-grid` | `repeat(auto-fill, minmax(min(100%, 21rem), 1fr))` | Intrinsic auto-fill |
| `.article-layout.has-toc` | `minmax(0, 68ch) minmax(14rem, 16.5rem)` (`>= 1080px`) | `< 1080px` -> `minmax(0, 1fr)` + mobile `<details>` |
| `.worlds-grid` | `repeat(2, minmax(0, 1fr))` | `<= 960px` -> `1fr` |
| `.oss-link` | `2.6rem minmax(0, 1.15fr) minmax(0, 1.85fr) 7.5rem` | `<= 960px` -> `2rem 1fr auto`; `<= 600px` -> `1fr auto` |
| `.cv-invite-inner` | `auto minmax(0, 1fr) auto` | `<= 960px` -> `minmax(0, 1fr) auto` (hides mark) |
| `.cv-mast-grid` | `minmax(0, 5.5fr) minmax(0, 6.5fr)` | `<= 960px` -> `1fr` |
| `.role-trigger-inner` | `minmax(0, 1.35fr) minmax(0, 1.15fr) auto auto` | `<= 960px` -> `minmax(0, 1fr) auto` (3-row stack) |
| `.role-body` / `.education-layout` | `minmax(0, 4fr) minmax(0, 8fr)` | `<= 960px` -> `1fr` |
| `.skills-grid` | `repeat(2, minmax(0, 1fr))` | `<= 960px` -> `1fr` |
| `.archive-grid` | `repeat(3, minmax(0, 1fr))` | `<= 960px` -> `1fr` |
| `.now-chapter` | `minmax(0, 4.2fr) minmax(0, 7.8fr)` | `<= 960px` -> `1fr` |
| `.footer-grid` | `minmax(0, 1fr) auto` | `<= 960px` -> `1fr`; `<= 768px` centered |

---

## 2. Open-Slash Brand Mark & Wordmark Pattern

The **Open-Slash** mark pairs an unboxed geometric lowercase monogram letter (in `currentColor`) with an accent forward slash (`var(--logo-slash)`) on a `40 × 36` coordinate grid.

### Geometric Construction Spec (`viewBox="0 0 40 36"`)

| Parameter | Exact Value | Notes |
| --- | --- | --- |
| ViewBox | `0 0 40 36` | Aspect ratio `10:9` |
| Slash path | `M33.7 3H39L30.5 33H25.2L33.7 3Z` | Constant across every monogram variant |
| Slash slant angle | `15.82°` | `atan2(8.5, 30)` from `(33.7, 3)` to `(25.2, 33)` |
| Slash horizontal width | `5.3` units | Top `33.7 → 39.0`, bottom `25.2 → 30.5` |
| Slash optical perpendicular width | `5.10` units | `5.3 × cos(15.82°)` |
| Letter stem width | `5.4` units | Balanced optically against `5.10` slanted bar |
| Letter bounding box | `x ∈ [2.0, 23.0]`, baseline `y = 33`, cap/ascender `y = 3`, x-height `y = 10.6` | Leaves an exact `2.2`-unit baseline gap before the slash foot at `x = 25.2` |

### Sanitized `a/` Lockup Example (`acme.dev`)

```html
<a href="/" class="brand-lockup" aria-label="acme.dev home">
  <svg class="brand-svg" viewBox="0 0 40 36" fill="none" aria-hidden="true">
    <!-- Geometric lowercase "a" (x: 2..23, y: 10.6..33, stem: 5.4, baseline gap: 2.2) -->
    <path
      class="logo-glyph"
      fill="currentColor"
      fill-rule="evenodd"
      d="M17.6 10.6H23V33H17.6V30.4C16 32.3 14.2 33 12 33C6.2 33 2 28.2 2 21.8C2 15.4 6.2 10.6 12 10.6C14.2 10.6 16 11.3 17.6 13.2V10.6ZM12.4 15.8C9.3 15.8 7.2 18.4 7.2 21.8C7.2 25.2 9.3 27.8 12.4 27.8C15.5 27.8 17.6 25.2 17.6 21.8C17.6 18.4 15.5 15.8 12.4 15.8Z"
    />
    <!-- Constant Open-Slash accent bar -->
    <path
      class="logo-slash"
      d="M33.7 3H39L30.5 33H25.2L33.7 3Z"
      fill="var(--logo-slash)"
    />
  </svg>
  <span class="brand-wordmark" aria-hidden="true">
    <span>acme</span><span class="brand-wordmark-dot">.</span><span class="brand-wordmark-tld">dev</span>
  </span>
</a>
```

```css
.brand-lockup {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  min-height: 44px;
  padding-block: 0.35rem;
  color: var(--ink);
  --logo-slash: var(--logo-slash-header);
  flex-shrink: 0;
}

.brand-svg {
  width: 30px;  /* Header size; footer overrides to 38px × 34px */
  height: 27px;
  flex-shrink: 0;
  overflow: visible;
}

.brand-svg .logo-slash {
  /* Dark mode sets --logo-slash-glow: drop-shadow(0 0 10px rgba(..., 0.45)) */
  filter: var(--logo-slash-glow);
  transition: transform 0.42s var(--ease-out-expo), fill 0.3s ease;
  transform-origin: center center;
}

.brand-lockup:hover .brand-svg .logo-slash,
.brand-lockup:focus-visible .brand-svg .logo-slash {
  transform: translate(1.6px, -1.2px);
}

.brand-wordmark {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.18rem; /* Footer overrides to 1.48rem */
  letter-spacing: -0.04em;
  line-height: 1;
  display: inline-flex;
  align-items: baseline;
}

.brand-wordmark-dot {
  color: var(--logo-slash);
  font-weight: 800;
  margin-inline: 0.03em;
}

.brand-wordmark-tld {
  color: var(--muted);
  font-weight: 600;
  transition: color 0.3s var(--ease-out-expo);
}

.brand-lockup:hover .brand-wordmark-tld,
.brand-lockup:focus-visible .brand-wordmark-tld {
  color: var(--ink);
}
```

---

## 3. Global Chrome

### 3.1 Sticky Blurred Header (`.site-header`)

Desktop structure: Brand lockup on the left; `.header-actions` cluster on the right combining primary nav, hairline-separated social/contact circles, `⌘K` pill trigger, and the unified Appearance Pill (`ThemeSwitcher` + palette orb popover).

```html
<header class="site-header">
  <div class="container header-inner">
    <a href="/" class="brand-lockup" aria-label="acme.dev home" aria-current="page">
      <!-- BrandLogo SVG + Wordmark -->
    </a>

    <div class="header-actions">
      <nav class="site-nav" aria-label="Primary navigation">
        <a href="/links" class="nav-link">Links</a>
        <a href="/notes" class="nav-link">Notes</a>
        <a href="/#studio" class="nav-link">Studio</a>
        <a href="/cv" class="nav-link">CV</a>
      </nav>

      <div class="header-social" role="group" aria-label="Social links and contact">
        <a href="https://github.com/acme-labs" class="header-icon-btn" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" title="GitHub">
          <!-- GitHubIcon (17px) -->
        </a>
        <a href="https://linkedin.com/in/alex-rivera" class="header-icon-btn" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" title="LinkedIn">
          <!-- LinkedInIcon (17px) -->
        </a>
        <div class="contact-reveal-root is-header-icon">
          <button type="button" class="header-icon-btn" aria-label="Contact Alex" title="Contact" aria-haspopup="dialog" aria-expanded="false">
            <!-- MailIcon (17px) -->
          </button>
          <!-- Native <dialog class="contact-dialog"> mounted here when open -->
        </div>
      </div>

      <button type="button" class="cmdk-trigger" aria-label="Open command palette" aria-keyshortcuts="Meta+K Control+K" title="Search and commands (⌘K)">
        <!-- SearchIcon (15px) -->
        <kbd class="cmdk-trigger-kbd" aria-hidden="true">⌘K</kbd>
      </button>

      <div class="appearance-control">
        <div class="appearance-pill">
          <div class="theme-switcher" role="radiogroup" aria-label="Color theme" style="--theme-idx: 2;">
            <span class="theme-thumb" aria-hidden="true"></span>
            <button type="button" class="theme-option" role="radio" aria-checked="false" aria-label="Light theme"><!-- Sun --></button>
            <button type="button" class="theme-option" role="radio" aria-checked="false" aria-label="Dark theme"><!-- Moon --></button>
            <button type="button" class="theme-option" role="radio" aria-checked="true" aria-label="System theme"><!-- Monitor --></button>
          </div>
          <span class="appearance-divider" aria-hidden="true"></span>
          <button type="button" class="palette-trigger" aria-label="Choose color palette" aria-expanded="false" aria-haspopup="dialog">
            <span class="palette-orb" style="background: linear-gradient(135deg, #1E1A17 0%, #3A312A 28%, #685B50 54%, #A09487 78%, #CFC6BA 100%);"></span>
          </button>
        </div>
        <!-- Optional .palette-popover when open -->
      </div>
    </div>

    <!-- Mobile hamburger trigger + push-down drawer (shown <=768px) -->
    <button type="button" class="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-nav-drawer" aria-label="Open navigation menu">
      <span class="hamburger-box" aria-hidden="true">
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
      </span>
    </button>
    <div id="mobile-nav-drawer" class="mobile-nav-drawer" aria-hidden="true" inert>...</div>
  </div>
</header>
```

```css
.site-header {
  position: sticky;
  top: 0;
  z-index: 60;
  background: var(--header-bg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--rule);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 1.5rem;
  min-height: 4.5rem;
}

.header-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: clamp(0.65rem, 1.6vw, 1.35rem);
  min-width: 0;
}

.site-nav {
  display: flex;
  align-items: center;
  gap: clamp(0.4rem, 1.5vw, 1.5rem);
}

.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  min-width: 44px;
  padding: 0.4rem 0.45rem;
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--ink);
  letter-spacing: -0.01em;
  transform: translate3d(var(--mag-x, 0px), var(--mag-y, 0px), 0);
  transition: transform 0.35s var(--ease-out-expo), color 0.25s ease;
}

.nav-link::after {
  content: "";
  position: absolute;
  left: 0.45rem;
  right: 0.45rem;
  bottom: 0.55rem;
  height: 1.5px;
  background: var(--cobalt);
  transform: scaleX(0);
  transform-origin: right center;
  transition: transform 0.42s var(--ease-out-expo);
}

.nav-link:hover,
.nav-link:focus-visible,
.nav-link[aria-current="page"] {
  color: var(--cobalt);
}

.nav-link:hover::after,
.nav-link:focus-visible::after,
.nav-link[aria-current="page"]::after {
  transform: scaleX(1);
  transform-origin: left center;
}

/* Social/Action Icon Cluster: 38px circle + inset: -3px = 44px hit box */
.header-social {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding-left: 0.65rem;
  border-left: 1px solid var(--rule);
  flex-shrink: 0;
}

.header-icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 999px;
  color: var(--muted);
  transition: color 0.25s var(--ease-out-expo), background-color 0.25s var(--ease-out-expo), transform 0.3s var(--ease-out-expo);
}

.header-icon-btn::after {
  content: "";
  position: absolute;
  inset: -3px; /* Expands interactive hit area to 44×44px */
}

.header-icon-btn:hover,
.header-icon-btn:focus-visible {
  color: var(--cobalt);
  background: color-mix(in srgb, var(--cobalt) 10%, var(--surface));
  transform: translateY(-1px);
}

.header-social-icon {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
}

/* Cmd+K Pill Trigger: 36px height + inset: -4px = 44px hit box */
.cmdk-trigger {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.42rem;
  height: 36px;
  padding: 0 0.55rem 0 0.68rem;
  border-radius: 999px;
  border: 1px solid var(--rule-strong);
  background: color-mix(in srgb, var(--surface) 84%, var(--chip-bg));
  color: var(--muted);
  flex-shrink: 0;
  transition: color 0.22s var(--ease-out-expo), border-color 0.22s var(--ease-out-expo), background-color 0.22s var(--ease-out-expo), transform 0.28s var(--ease-out-expo);
}

.cmdk-trigger::after {
  content: "";
  position: absolute;
  inset: -4px;
}

.cmdk-trigger-kbd {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.7rem;
  font-weight: 600;
  line-height: 1;
  padding: 0.18rem 0.36rem;
  border-radius: 6px;
  border: 1px solid var(--rule);
  background: var(--bg);
  color: var(--muted);
}

/* Appearance Pill: 40px outer capsule, 108×32px 3-way slider + 32px orb */
.appearance-control {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.appearance-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 40px;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid var(--rule-strong);
  background: color-mix(in srgb, var(--surface) 84%, var(--chip-bg));
  box-shadow: inset 0 1px 2px rgba(11, 12, 16, 0.07);
}

.theme-switcher {
  position: relative;
  display: inline-grid;
  grid-template-columns: repeat(3, 1fr);
  align-items: center;
  width: 108px;
  height: 32px;
  border-radius: 999px;
}

.theme-thumb {
  position: absolute;
  inset: 0 auto 0 0;
  width: calc(100% / 3);
  border-radius: 999px;
  background: var(--theme-thumb-bg);
  box-shadow: var(--theme-thumb-shadow);
  transform: translateX(calc(var(--theme-idx, 2) * 100%));
  transition: transform 0.36s var(--spring-ease), background-color 0.25s ease, box-shadow 0.25s ease;
  pointer-events: none;
}

.theme-option {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  border-radius: 999px;
  color: var(--muted);
}

.theme-option[aria-checked="true"] {
  color: var(--theme-thumb-ink);
}

.appearance-divider {
  width: 1px;
  height: 18px;
  margin-inline: 1px;
  background: var(--rule-strong);
}

.palette-trigger {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 999px;
}

.palette-trigger::after {
  content: "";
  position: absolute;
  inset: -4px;
}

.palette-orb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.3), 0 0 0 1px var(--rule-strong);
}

/* Compact desktop collapse (769px–980px) */
@media (min-width: 769px) and (max-width: 980px) {
  .header-inner { gap: 0.65rem; }
  .header-actions { gap: 0.5rem; }
  .site-nav { gap: 0.15rem; }
  .nav-link { padding-inline: 0.35rem; font-size: 0.91rem; }
  .header-social { padding-left: 0.45rem; gap: 0.12rem; }
  .header-icon-btn { width: 34px; height: 34px; }
  .header-icon-btn::after { inset: -5px; } /* Preserves 44×44px target */
  .cmdk-trigger { width: 36px; height: 36px; padding: 0; }
  .cmdk-trigger-kbd { display: none; }
}
```

### 3.2 Mobile Push-Down Drawer (`<= 768px`)

At `<= 768px`, desktop nav, social icons, `Cmd+K` pill, and the palette orb popover hide. The `ThemeSwitcher` remains inline in the header bar (expanded to `134×44px` with `44×44px` segments), paired with a `44×44px` morphing hamburger button that opens a full-bleed push-down drawer with **no dimming overlay**.

```css
.mobile-menu-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 999px;
  border: 1px solid var(--rule-strong);
  background: var(--surface);
  color: var(--ink);
  flex-shrink: 0;
}

.hamburger-box { position: relative; width: 18px; height: 14px; display: block; }
.hamburger-line {
  position: absolute;
  left: 0;
  width: 100%;
  height: 1.75px;
  border-radius: 999px;
  background: currentColor;
  transition: transform 0.34s var(--ease-out-expo), opacity 0.2s ease;
}
.hamburger-line:nth-child(1) { top: 0; }
.hamburger-line:nth-child(2) { top: 6px; }
.hamburger-line:nth-child(3) { top: 12px; }

.mobile-menu-btn.is-open .hamburger-line:nth-child(1) { transform: translateY(6px) rotate(45deg); }
.mobile-menu-btn.is-open .hamburger-line:nth-child(2) { opacity: 0; transform: scaleX(0); }
.mobile-menu-btn.is-open .hamburger-line:nth-child(3) { transform: translateY(-6px) rotate(-45deg); }

@media (max-width: 768px) {
  .site-nav, .header-social, .cmdk-trigger,
  .appearance-divider, .palette-trigger, .palette-popover { display: none; }

  /* Preserve globally-triggered contact <dialog> even when .header-social is hidden */
  .header-social:has(.contact-dialog[open]),
  .header-social:has(.contact-dialog[open]) .contact-reveal-root.is-header-icon {
    display: contents;
  }
  .header-social:has(.contact-dialog[open]) > .header-icon-btn,
  .header-social:has(.contact-dialog[open]) .contact-reveal-root > .header-icon-btn,
  .header-social:has(.contact-dialog[open]) .contact-copied-pill { display: none; }

  .header-inner { flex-wrap: wrap; min-height: 0; padding-top: 0.72rem; padding-bottom: 0; gap: 0; }
  .brand-lockup { margin-right: auto; margin-bottom: 0.72rem; }
  .header-actions { gap: 0; margin-right: 0.55rem; margin-bottom: 0.72rem; }
  .appearance-pill { height: auto; min-height: 44px; }
  .theme-switcher { width: 134px; height: auto; min-height: 44px; }
  .theme-option { min-width: 44px; min-height: 44px; }
  .mobile-menu-btn { display: inline-flex; margin-bottom: 0.72rem; }

  .mobile-nav-drawer {
    display: grid;
    grid-template-rows: 0fr;
    flex: 0 0 calc(100% + (var(--gutter) * 2));
    width: calc(100% + (var(--gutter) * 2));
    margin-inline: calc(var(--gutter) * -1);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition:
      grid-template-rows 0.42s var(--ease-out-expo),
      opacity 0.28s ease,
      visibility 0s linear 0.42s;
  }

  .mobile-nav-drawer.is-open {
    grid-template-rows: 1fr;
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transition: grid-template-rows 0.42s var(--ease-out-expo), opacity 0.28s ease, visibility 0s;
  }

  .mobile-nav-drawer-inner { overflow: hidden; }
  .mobile-nav-content {
    padding: 0.65rem var(--gutter) 1.25rem;
    border-top: 1px solid var(--rule);
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .mobile-palette-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
    max-height: min(46vh, 320px);
    overflow-y: auto;
    overscroll-behavior: contain;
  }
}
```

#### Mobile Drawer Content Order & Accessibility Contract

1. **Command Palette trigger** (`.cmdk-mobile-trigger`, `min-height: 48px`) — closes drawer silently and dispatches `ks-open-command-palette`.
2. **Primary nav list** (`.mobile-nav-list` -> `.mobile-nav-link`, `min-height: 48px`, label on left + right-pointing `→` arrow shifting `+3px` on hover/active).
3. **Hairline divider** (`.mobile-nav-divider`, `1px` `var(--rule)`).
4. **Collapsible Palette accordion** (`.mobile-palette-section`) — toggle button (`48px`) displays mini 5-stop swatch (`56×14px` pill), active palette name, and rotating `180°` chevron; reveals optional "Reset to site default" pill (`44px`) and 2-column `.mobile-palette-grid`.
5. **Hairline divider** + **Social & Contact row** (`.mobile-nav-social`, wrapped `.editorial-link` anchors + contact trigger).

**A11y & Lifecycle Rules:**
- Toggle button maintains `aria-expanded="true|false"` and `aria-controls="mobile-nav-drawer"`.
- Drawer maintains `aria-hidden="true|false"` and DOM property `drawerEl.inert = !open` (plus `tabindex="-1"` fallback on children when closed).
- On open: focus moves to the first `.cmdk-mobile-trigger, .mobile-nav-link`; announce `"Navigation menu opened."` in `#a11y-announcer`.
- Auto-close triggers:
  - `Escape` key (ignored if `document.querySelector("dialog[open]")` exists) -> closes and **restores focus** to `.mobile-menu-btn`.
  - Outside `pointerdown` (ignored while any `<dialog open>` is active) -> closes silently without stealing focus.
  - `hashchange` or `window.matchMedia("(min-width: 769px)")` crossing to desktop -> closes cleanly and resets nested palette accordion.

### 3.3 Footer (`.site-footer`) & `.editorial-link`

```html
<footer class="site-footer" id="contact">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand-col">
        <a href="/" class="brand-lockup" aria-label="acme.dev, return home">
          <!-- BrandLogo SVG (scales to 38×34px) + Wordmark (1.48rem) -->
        </a>
        <p class="footer-caption">
          Alex Rivera, Portland, OR ·
          <a href="/privacy" class="editorial-link">Privacy</a> ·
          <a href="/terms" class="editorial-link">Terms</a>
        </p>
      </div>

      <div class="footer-nav-col">
        <nav class="footer-links" aria-label="Footer links">
          <a href="/cv" class="editorial-link">CV</a>
          <a href="/links" class="editorial-link">Links</a>
          <a href="/notes" class="editorial-link">Notes</a>
          <a href="/now" class="editorial-link">Now</a>
          <a href="/search" class="editorial-link">Search</a>
          <a href="https://github.com/acme-labs" class="editorial-link" target="_blank" rel="noopener noreferrer">GitHub</a>
          <button type="button" class="editorial-link is-icon-link">Contact</button>
        </nav>
      </div>
    </div>
  </div>
</footer>
```

```css
.site-footer {
  background: var(--footer-bg);
  color: var(--dark-ink);
  border-top: 1px solid var(--footer-rule);
  padding-top: clamp(3.4rem, 6.5vw, 5.2rem);
  padding-bottom: clamp(2.4rem, 4.5vw, 3.4rem);
}

.footer-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 2rem clamp(2rem, 5vw, 4rem);
  align-items: start;
}

.footer-brand-col {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
}

.footer-brand-col .brand-svg { width: 38px; height: 34px; }
.footer-brand-col .brand-wordmark { font-size: 1.48rem; }
.footer-caption { margin: 0; font-size: 0.96rem; color: var(--dark-muted); }

.footer-nav-col { display: flex; flex-direction: column; align-items: flex-end; gap: 0.6rem; }
.footer-links { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 0.25rem 1.75rem; }

/* Dual-underline editorial link (44×44px minimum target) */
.editorial-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.42rem;
  min-width: 44px;
  min-height: 44px;
  padding-block: 0.5rem;
  font-weight: 500;
  font-size: 0.96rem;
  color: var(--ink);
  transition: color 0.28s var(--ease-out-expo);
}

.editorial-link::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0.58rem;
  height: 1.5px;
  background: var(--rule-strong);
}

.editorial-link::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0.58rem;
  height: 1.5px;
  background: var(--cobalt);
  z-index: 1;
  transform: scaleX(0);
  transform-origin: right center;
  transition: transform 0.4s var(--ease-out-expo);
}

.editorial-link:hover,
.editorial-link:focus-visible { color: var(--cobalt); }
.editorial-link:hover::before,
.editorial-link:focus-visible::before { transform: scaleX(1); transform-origin: left center; }
```

At `<= 960px`, `.footer-grid` stacks to `1fr` and left-aligns `.footer-nav-col`. At `<= 768px`, `.footer-grid`, `.footer-brand-col`, `.footer-nav-col`, and `.footer-links` center horizontally.

---

## 4. Core Editorial Page & Section Patterns

### 4.1 Full-Bleed Hero + 3-Column Architectural Identity Strip

```html
<section class="hero">
  <!-- Optional unboxed interactive canvas (see motion-and-canvas.md) -->
  <div class="gravity-backdrop" aria-hidden="true">
    <canvas class="gravity-canvas"></canvas>
  </div>

  <div class="container hero-content">
    <div class="hero-copy">
      <a href="/now" class="status-beacon">
        <span class="status-dot is-ok" aria-hidden="true"></span>
        <span class="status-beacon-label">Now</span>
        <span class="status-beacon-sep" aria-hidden="true">·</span>
        <span class="status-beacon-text">Designing distributed developer tools at Acme Labs</span>
        <span class="status-beacon-cta" aria-hidden="true">/now →</span>
      </a>

      <h1 class="hero-statement">
        <span class="hero-line hero-line-1">
          <span class="hero-word">Systems engineered</span>
        </span>
        <span class="hero-line hero-line-3">
          <span class="hero-serif">for <span class="hero-serif-accent">quiet clarity.</span></span>
        </span>
      </h1>

      <p class="hero-lead">
        Independent engineer and writer in Portland building resilient infrastructure, tactile interfaces, and open-source tools.
      </p>
    </div>

    <div class="identity-strip">
      <div class="identity-col">
        <p class="identity-primary">Alex Rivera</p>
        <p class="identity-secondary">Principal Engineer · Acme Labs</p>
      </div>
      <div class="identity-col">
        <p class="identity-primary">Portland, OR</p>
        <p class="identity-secondary">Distributed systems &amp; UI craft</p>
      </div>
      <div class="identity-col">
        <p class="identity-primary">Elsewhere</p>
        <div class="identity-actions">
          <a href="/cv" class="editorial-link">Read CV</a>
          <a href="/notes" class="editorial-link">Notes</a>
          <button type="button" class="editorial-link">Contact</button>
        </div>
      </div>
    </div>
  </div>
</section>
```

```css
.hero {
  position: relative;
  isolation: isolate;
  min-height: calc(82vh - 4.5rem);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-top: clamp(3rem, 8vh, 6rem);
  padding-bottom: clamp(2.8rem, 6vh, 4.5rem);
  overflow: clip;
}

/* Layer -1a: Palette radial hero wash */
.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--hero-wash);
  pointer-events: none;
  z-index: -1;
}

/* Layer -1b: Palette SVG/CSS texture with soft right-biased mask */
.hero::after {
  content: "";
  position: absolute;
  inset: 0;
  background-image: var(--palette-texture);
  opacity: var(--hero-texture-opacity);
  pointer-events: none;
  z-index: -1;
  -webkit-mask-image: radial-gradient(ellipse 58% 64% at 72% 44%, black 0%, rgba(0, 0, 0, 0.42) 52%, transparent 78%);
  mask-image: radial-gradient(ellipse 58% 64% at 72% 44%, black 0%, rgba(0, 0, 0, 0.42) 52%, transparent 78%);
}

.hero-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1 1 auto;
  gap: clamp(2.8rem, 6.5vh, 5.2rem);
}

.hero-copy { max-width: 68rem; display: flex; flex-direction: column; gap: clamp(1.4rem, 3vw, 2.2rem); }
.hero-statement { margin: 0; display: flex; flex-direction: column; gap: clamp(0.18rem, 0.7vw, 0.45rem); }
.hero-line { display: flex; align-items: baseline; }

.hero-word {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: clamp(2.25rem, 6.2vw, 6rem);
  line-height: 0.95;
  letter-spacing: -0.045em;
  color: var(--ink);
}

.hero-line-3 { padding-left: clamp(0rem, 4.5vw, 5.5rem); padding-top: 0.1rem; }

.hero-serif {
  font-family: var(--font-serif);
  font-style: italic;
  font-weight: 400;
  font-size: clamp(2.85rem, 7.8vw, 7.6rem);
  line-height: 0.92;
  letter-spacing: -0.022em;
  color: var(--ink);
}

.hero-serif-accent { color: var(--cobalt); }
.hero-lead {
  margin: 0;
  max-width: 48ch;
  font-size: clamp(1.04rem, 1.32vw, 1.22rem);
  line-height: 1.62;
  color: var(--muted);
  letter-spacing: -0.01em;
}

.identity-strip {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.25fr);
  border-top: 1px solid var(--rule);
  background: color-mix(in srgb, var(--bg) 78%, transparent);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.identity-col {
  min-width: 0;
  padding-block: clamp(1.15rem, 2.2vw, 1.65rem);
  padding-inline: clamp(1.15rem, 2.4vw, 2rem);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.identity-col + .identity-col { border-left: 1px solid var(--rule); }
.identity-primary { margin: 0; font-family: var(--font-display); font-weight: 600; font-size: 1.08rem; letter-spacing: -0.02em; color: var(--ink); }
.identity-secondary { margin: 0; font-size: 0.96rem; color: var(--muted); }
.identity-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.2rem 1.25rem; margin-top: -0.35rem; }
```

### 4.2 Editorial Ledger List (Curated Links / Bookmarks / Index)

Full-bleed ruled rows with a 4-column interior grid, stretched primary link, elevated inline note links, directional cobalt ink-wipe, top+bottom 3-column pagination, and smart tag partitioning.

```html
<section class="finds-band">
  <!-- Optional top pagination (same markup as bottom with .is-top) -->
  <nav class="container finds-pagination is-top" aria-label="Pagination">
    <div class="finds-page-slot is-prev">
      <a href="/links?page=1" class="pill-btn finds-page-btn">← Previous</a>
    </div>
    <span class="finds-page-status">Page 2 of 6</span>
    <div class="finds-page-slot is-next">
      <a href="/links?page=3" class="pill-btn finds-page-btn">Next →</a>
    </div>
  </nav>

  <ul class="finds-list">
    <li class="find-item">
      <div class="find-row" data-wipe="bottom">
        <div class="container find-inner">
          <span class="find-cat">Typography</span>
          <a href="/links/swiss-grid-systems" class="find-title">
            <span class="find-title-text">Grid Systems in Editorial Web Layouts</span>
          </a>
          <div class="find-note">
            <p>Sharp breakdown of optical margins and <a href="https://example.com/ref">baseline cadence</a>.</p>
          </div>
          <div class="find-meta-end">
            <span class="find-has-take-badge">Notes</span>
            <span class="find-source">example.com</span>
          </div>
        </div>
      </div>
    </li>
  </ul>
</section>
```

```css
.finds-band {
  border-top: 1px solid var(--rule);
  padding-top: clamp(3.6rem, 7.5vw, 6.2rem);
  padding-bottom: clamp(4.2rem, 8vw, 6.8rem);
}

.finds-list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--rule); }
.find-item { border-bottom: 1px solid var(--rule); }
.find-row { position: relative; display: block; width: 100%; overflow: hidden; isolation: isolate; }

.find-inner {
  display: grid;
  grid-template-columns: 7.5rem minmax(0, 1.15fr) minmax(0, 1.45fr) 11.5rem;
  align-items: center;
  gap: 0.75rem clamp(1.1rem, 2.8vw, 2.4rem);
  padding-block: clamp(1.35rem, 2.5vw, 2rem);
}

.find-cat {
  justify-self: start;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0.28rem 0.76rem;
  border-radius: 999px;
  border: 1px solid var(--rule-strong);
  background: var(--surface);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-body);
}

/* Stretched hit area covers entire row; inline links inside .find-note sit at z-index: 2 */
.find-title {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: clamp(1.16rem, 1.85vw, 1.56rem);
  line-height: 1.16;
  letter-spacing: -0.028em;
  color: var(--ink);
}
.find-title::after { content: ""; position: absolute; inset: 0; z-index: 1; }
.find-title:focus-visible { outline: 2.5px solid #FAFAFC; outline-offset: 3px; border-radius: 4px; }
.find-title-text { display: inline-block; transition: transform 0.48s var(--ease-out-expo); }

.find-note { margin: 0; font-size: 0.96rem; line-height: 1.55; color: var(--muted); }
.find-note a { position: relative; z-index: 2; text-decoration: underline; text-underline-offset: 2px; }

.find-meta-end {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  justify-self: end;
  gap: 0.55rem;
  white-space: nowrap;
}

.find-source { font-size: 0.88rem; font-weight: 500; color: var(--muted); overflow: hidden; text-overflow: ellipsis; }

/* Inverted text on ink-wipe hover / keyboard focus (no text shift on focus-visible) */
.find-row:hover .find-title,
.find-row:has(.find-title:focus-visible) .find-title,
.find-row:hover .find-source,
.find-row:has(.find-title:focus-visible) .find-source { color: #FAFAFC; }
.find-row:hover .find-title:not(:focus-visible) .find-title-text { transform: translateX(8px); }
.find-row:hover .find-note,
.find-row:has(.find-title:focus-visible) .find-note { color: rgba(250, 250, 252, 0.9); }
.find-row:hover .find-cat,
.find-row:has(.find-title:focus-visible) .find-cat {
  background: rgba(250, 250, 252, 0.16);
  border-color: rgba(250, 250, 252, 0.38);
  color: #FAFAFC;
}

/* 3-column symmetric pagination */
.finds-pagination {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 0.75rem 1.25rem;
  padding-block: 1.25rem;
}
.finds-pagination.is-top { border-bottom: 1px solid var(--rule); }
.finds-page-slot.is-prev { justify-self: start; }
.finds-page-slot.is-next { justify-self: end; }
.finds-page-status { font-size: 0.9rem; font-weight: 500; color: var(--muted); font-variant-numeric: tabular-nums; }
```

#### Smart Tag Filter Bar (`partitionTags`)

Always display `All`, optional annotated toggle (`.finds-annotated-chip`), up to `maxVisible = 5` tag chips, and a dashed `.finds-tag-toggle` chip (`+N more tags` / `Show fewer`) revealing `.finds-tags-extra`. If any active tag falls outside the top 5, `partitionTags` promotes it into the visible row while preserving the original frequency/sort order:

```js
export function partitionTags(tagCounts, activeTags, maxVisible = 5) {
  if (tagCounts.length <= maxVisible) return { visible: tagCounts, extra: [] };
  const activeSet = new Set(
    (Array.isArray(activeTags) ? activeTags : [activeTags])
      .map((t) => (typeof t === "string" ? t.trim().toLowerCase() : ""))
      .filter(Boolean)
  );
  if (activeSet.size === 0) {
    return { visible: tagCounts.slice(0, maxVisible), extra: tagCounts.slice(maxVisible) };
  }
  const visibleIdx = new Set();
  for (let i = 0; i < tagCounts.length; i++) {
    if (activeSet.has(tagCounts[i].tag.toLowerCase())) visibleIdx.add(i);
  }
  for (let i = 0; i < tagCounts.length && visibleIdx.size < maxVisible; i++) {
    visibleIdx.add(i);
  }
  const visible = [], extra = [];
  for (let i = 0; i < tagCounts.length; i++) {
    (visibleIdx.has(i) ? visible : extra).push(tagCounts[i]);
  }
  return { visible, extra };
}
```

### 4.3 Editorial Card Grid & Long-Form Article Reader

#### Card Grid (`.entries-grid` + `.entry-card`)

```css
.entries-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr));
  gap: clamp(1.35rem, 2.8vw, 2.2rem);
}

.entry-card {
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: 20px;
  border: 1px solid var(--rule);
  background: var(--surface);
  overflow: hidden;
  transition:
    border-color 0.35s var(--ease-out-expo),
    transform 0.42s var(--ease-out-expo),
    box-shadow 0.42s var(--ease-out-expo);
}

.entry-card:hover,
.entry-card:has(.entry-card-title a:focus-visible) {
  border-color: var(--cobalt);
  transform: translateY(-2px);
  box-shadow: 0 20px 44px -28px rgba(11, 12, 16, 0.34);
}

.entry-card:has(.entry-card-title a:focus-visible) {
  outline: 2.5px solid var(--cobalt);
  outline-offset: 3px;
}

.entry-card-media { aspect-ratio: 16 / 9; overflow: hidden; background: var(--chip-bg); border-bottom: 1px solid var(--rule); }
.entry-card-media img { width: 100%; height: 100%; object-fit: cover; }
.entry-card-body { padding: 1.35rem 1.45rem 1.5rem; display: flex; flex-direction: column; gap: 0.7rem; flex: 1 1 auto; }
.entry-card-title a::after { content: ""; position: absolute; inset: 0; }
.entry-card-title a:focus-visible { outline: none; }
```

#### Long-Form Article Shell, Responsive TOC & Prose Enhancements

```html
<article class="article-shell">
  <div class="container">
    <header class="article-header">
      <div class="entry-card-meta">
        <span class="entry-card-kind">Essay</span>
        <time datetime="2026-04-12">Apr 12, 2026</time>
        <span class="entry-card-reading">6 min read</span>
      </div>
      <h1 class="article-title">Designing Calm Interfaces</h1>
      <p class="article-summary">How optical discipline and restrained motion sustain reading flow.</p>
    </header>

    <div class="article-layout has-toc">
      <!-- Mobile TOC (<1080px only) -->
      <details class="article-toc-mobile">
        <summary class="article-toc-summary">On this page</summary>
        <ol class="article-toc-list">
          <li class="article-toc-item"><a href="#cadence" class="article-toc-link">Spatial cadence</a></li>
          <li class="article-toc-item is-sub"><a href="#measures" class="article-toc-link">Line measures</a></li>
        </ol>
      </details>

      <div class="article-prose">
        <h2 id="cadence">Spatial cadence</h2>
        <p>Keep body prose within a <mark>68ch reading measure</mark> for effortless saccades.</p>

        <aside class="prose-callout is-note" data-callout="note">
          <p><strong>Note:</strong> Use <code>overflow-x: clip</code> on ancestors of sticky TOC sidebars.</p>
        </aside>

        <figure data-align="right">
          <img src="/img/grid-diagram.png" alt="Editorial column proportion diagram" />
          <figcaption>Two-column asymmetric reading grid at 1080px+.</figcaption>
        </figure>

        <pre class="has-code-copy"><code>:root { --max-w: 1440px; }</code><button type="button" class="code-copy-btn">Copy</button></pre>
      </div>

      <!-- Sticky Desktop TOC (>=1080px only) -->
      <aside class="article-toc" aria-label="Table of contents">
        <p class="article-toc-heading">On this page</p>
        <ol class="article-toc-list">
          <li class="article-toc-item"><a href="#cadence" class="article-toc-link is-active" aria-current="location">Spatial cadence</a></li>
          <li class="article-toc-item is-sub"><a href="#measures" class="article-toc-link">Line measures</a></li>
        </ol>
      </aside>
    </div>
  </div>
</article>
```

**Prose & TOC Specifications:**
- **Prose measure**: `max-width: 68ch`, `font-size: clamp(1.02rem, 1.15vw, 1.12rem)`, `line-height: 1.72`, `color: var(--ink-body)`. Headings use `--font-display`, `margin-top: 2.1em`, `clear: both`.
- **Desktop TOC (`>= 1080px`)**: `.article-layout.has-toc` switches to `grid-template-columns: minmax(0, 68ch) minmax(14rem, 16.5rem)` with `gap: 2.25rem clamp(2.25rem, 4.5vw, 4.25rem)`; `.article-toc` uses `position: sticky; top: 6.25rem; max-height: calc(100dvh - 8rem); overflow-y: auto`.
- **TOC Scrollspy**: Observe `.article-prose h2[id], .article-prose h3[id]` with `new IntersectionObserver(cb, { rootMargin: "-12% 0px -70% 0px", threshold: [0, 1] })`. Track currently intersecting heading IDs in a `Set`; pick the first intersecting heading in DOM order, falling back to the last heading with `getBoundingClientRect().top <= 140`. Toggle `.is-active` and `aria-current="location"` on matching desktop and mobile TOC links.
- **Code block copy button**: Add `.has-code-copy` (`position: relative; padding-top: 2.55rem`) to `<pre>` and position `.code-copy-btn` at `top: 0.55rem; right: 0.6rem; min-height: 30px; border-radius: 999px`. On copy, toggle `.is-copied` (`var(--cobalt-fill)` background, `var(--on-accent)` ink) and reset after `1800ms`.
- **Callout variants (`.prose-callout`)**: `14px` radius, `1px` tinted border, `3.5px` left accent border:
  - `note` (`[data-callout="note"]`): `var(--cobalt)` border-left, `7%` cobalt surface mix.
  - `tip` (`[data-callout="tip"]`): `#16A34A` light / `#4ADE80` dark border-left, `9%`–`12%` green surface mix.
  - `warn` (`[data-callout="warn"]`): `#D97706` light / `#FBBF24` dark border-left, `10%`–`13%` amber surface mix.
- **`<mark>` highlight**: `padding: 0.08em 0.32em; border-radius: 5px; background: color-mix(in srgb, var(--cobalt) 18%, transparent)` (`28%` in dark mode).
- **Aligned/floating `<figure>`**: `data-align="center"` (`margin-inline: auto`), `data-align="full"` (`width: 100%`), `data-align="left" | "right"` floats at `>= 720px` with `max-width: min(55%, 100%)` and `1.65rem` horizontal margin, unfloating to `width: 100%` at `<= 719px`. `.article-prose::after { content: ""; display: table; clear: both; }` prevents float bleed.
- **Native `<dialog class="article-lightbox">` zoom**: Enhance prose `<img>` elements (skipping images inside `<a>` or carrying `[data-no-lightbox]`) with `cursor: zoom-in`, `tabindex="0"`, `role="button"`, and click/`Enter`/`Space` handlers. Open a top-layer `<dialog class="article-lightbox">` (`max-width: min(94vw, 1280px)`, `max-height: 92dvh`, `::backdrop` `rgba(7, 8, 12, 0.88)` + `blur(10px)`), resolve caption from `figcaption` -> `data-caption` -> `alt`, focus the `44×44px` `.article-lightbox-close` button on open, dismiss on backdrop click or `Escape`, and restore focus to the originating `<img>`.

### 4.4 Tonal Feature Chapter & Showcase Rows

In Light mode, `.dark-chapter` renders as a calm tinted paper band (`--dark-bg: var(--p-chapter)` or `#F2F4F9`); in Dark mode it deepens cleanly. It uses `animation-timeline: view()` to emerge from `scale(0.955)` + `border-radius: 36px` to full-bleed `scale(1)` + `0px` (see [motion-and-canvas.md](motion-and-canvas.md)).

```html
<div class="dark-chapter-wrap">
  <section class="dark-chapter" id="studio">
    <div class="lab-stage">
      <div class="lab-aurora" aria-hidden="true"></div>
      <div class="container">
        <h2 class="chapter-headline">Crafted systems <em>built in the open.</em></h2>

        <div class="worlds-grid">
          <article class="world-panel">
            <div class="world-top">
              <h3 class="world-title">Physical <em>prototyping</em></h3>
              <svg class="making-glyph" viewBox="0 0 58 54" fill="none" aria-hidden="true">
                <path class="mg-l3" d="M29 6L50 16L29 26L8 16L29 6Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
                <path class="mg-l2" d="M8 26L29 36L50 26" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                <path class="mg-l1" d="M8 36L29 46L50 36" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </div>
            <p class="world-prose">Iterative enclosures, custom fixtures, and small-batch hardware experiments.</p>
            <ul class="lab-stack-list">
              <li class="lab-token">CAD</li>
              <li class="lab-token">PETG-CF</li>
              <li class="lab-token">ESP32</li>
            </ul>
            <p class="world-note"><a href="/notes?topic=hardware" class="editorial-link">Read build logs</a></p>
          </article>
          <!-- Second .world-panel -->
        </div>
      </div>
    </div>

    <div class="oss-stage">
      <div class="container">
        <div class="section-head">
          <div>
            <h2 class="section-title">Open Source</h2>
            <p class="section-aside">Small utilities with sharp edges removed.</p>
          </div>
        </div>
        <ol class="oss-list">
          <li class="oss-row">
            <a href="https://github.com/acme-labs/kit" class="oss-link" target="_blank" rel="noopener noreferrer">
              <span class="oss-num">01</span>
              <span class="oss-name">acme-kit</span>
              <p class="oss-desc">Zero-dependency CSS token compiler and palette contrast verifier.</p>
              <span class="oss-lang">TypeScript</span>
            </a>
          </li>
        </ol>
      </div>
    </div>
  </section>
</div>
```

**Key Measurements & Hover Mechanics:**
- `.lab-stage::before`: `height: 22rem` top texture strip masked via `linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.45) 55%, transparent 100%)`.
- `.lab-aurora`: `filter: blur(74px)`, `height: clamp(20rem, 44vw, 36rem)`, `opacity: var(--dark-aurora-opacity)`, drifts over `14s` while tracking `--lab-x`/`--lab-y`.
- `.worlds-grid`: `repeat(2, minmax(0, 1fr))` -> `1fr` at `<= 960px`; `.world-panel`: `border-radius: 24px`, `backdrop-filter: blur(12px)`, `background: var(--dark-panel)`.
- `.making-glyph`: `58×54px` isometric layers lifting cleanly on `.world-panel:hover` (`.mg-l3`: `-3px`, `.mg-l2`: `-1.5px`, `.mg-l1`: `+1px`, `0.5s var(--ease-out-expo)`).
- `.oss-link`: `grid-template-columns: 2.6rem minmax(0, 1.15fr) minmax(0, 1.85fr) 7.5rem`. Serif italic index `01`/`02`, left-to-right gradient wipe (`var(--oss-wipe-bg)`), `.oss-name` nudges `+8px`, `.oss-lang` pill inverts to `--cobalt-fill` and nudges `-4px`. Optional `.oss-telemetry` row spans `grid-column: 3 / -1; grid-row: 2`.

#### Zero-JS CSS-Variable SSR SVG Sparklines

For live status cards or repository rows inside `.dark-chapter`, bind SVG `stroke`, `fill`, and `<linearGradient>` `<stop stop-color>` directly to CSS custom properties instead of hardcoded hex values. Theme and palette switches recolor every chart instantaneously with zero client JS:

```html
<!-- UsageAreaChart: viewBox 220×56, aspect-ratio 220/56 -->
<svg class="telemetry-chart-svg" viewBox="0 0 220 56" role="img" aria-label="CPU utilization: current 42%, peak 68%">
  <defs>
    <linearGradient id="tg-cpu" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--telemetry-accent, var(--cobalt))" stop-opacity="0.26" />
      <stop offset="100%" stop-color="var(--telemetry-accent, var(--cobalt))" stop-opacity="0.02" />
    </linearGradient>
  </defs>
  <line x1="3" y1="6" x2="214" y2="6" stroke="var(--telemetry-grid, var(--rule))" stroke-width="1" stroke-dasharray="2 3" vector-effect="non-scaling-stroke" />
  <path d="M 3 51 L 3 34 L 108 22 L 214 31 L 214 51 Z" fill="url(#tg-cpu)" />
  <polyline fill="none" stroke="var(--telemetry-accent, var(--cobalt))" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="3,34 108,22 214,31" />
  <circle cx="214" cy="31" r="4.5" fill="var(--telemetry-accent, var(--cobalt))" fill-opacity="0.22" />
  <circle cx="214" cy="31" r="2.35" fill="var(--telemetry-accent, var(--cobalt))" />
</svg>

<!-- CommitBarSparkline: 12 weekly 2px bars on 8px step inside 96×24 viewBox -->
<svg class="oss-sparkline" viewBox="0 0 96 24" role="img" aria-label="12-week commit activity: 28 commits">
  <rect class="oss-spark-bar is-quiet" x="3" y="20" width="2" height="2" rx="1" />
  <rect class="oss-spark-bar is-active" x="11" y="10" width="2" height="12" rx="1" fill-opacity="0.82" />
</svg>
```

Set `.oss-spark-bar.is-active { fill: var(--cobalt); }` and `.oss-spark-bar.is-quiet { fill: var(--dark-rule, var(--rule-strong)); }`. Inside `.dark-chapter`, rebind `--telemetry-card-bg: var(--dark-panel)` and `--telemetry-grid: var(--dark-rule)` so cards inherit light/dark chapter tokens automatically.

### 4.5 Expandable Editorial Timeline / Accordion & Native `<details>` Archive

Full-bleed experience/timeline rows expand via pure-CSS `grid-template-rows: 0fr -> 1fr` on `--spring-ease` (`0.66s`). Directional cobalt ink-wipes run only on **closed** rows (`.role-item:not(.is-open)`), avoiding visual noise once a panel is open.

```html
<section class="career-section">
  <div class="container">
    <div class="section-head">
      <div>
        <h2 class="section-title">Experience</h2>
        <p class="section-aside">Selected roles and systems shipped.</p>
      </div>
      <div class="action-cluster">
        <button type="button" class="pill-btn" data-toggle-all-roles aria-pressed="false">Expand all roles</button>
      </div>
    </div>
  </div>

  <ol class="career-list">
    <li class="role-item is-open">
      <h3 class="role-heading">
        <button type="button" class="role-trigger" data-role-trigger data-wipe="bottom" aria-expanded="true" aria-controls="role-panel-1">
          <span class="container role-trigger-inner">
            <span class="role-company">Acme Labs</span>
            <span class="role-title">Principal Systems Engineer</span>
            <span class="role-dates">2023 — Present</span>
            <span class="role-plus" aria-hidden="true"></span>
          </span>
        </button>
      </h3>
      <div id="role-panel-1" class="role-panel is-open">
        <div class="role-panel-inner">
          <div class="container role-body">
            <div class="role-stack-col">
              <p class="role-stack-heading">Core stack</p>
              <ul class="role-stack-list">
                <li class="role-stack-chip">Go</li>
                <li class="role-stack-chip">TypeScript</li>
                <li class="role-stack-chip">Kubernetes</li>
              </ul>
            </div>
            <ul class="role-bullets">
              <li>Led architecture for multi-region edge routing handling 40k req/s at p99 &lt; 18ms.</li>
              <li>Built zero-downtime deployment pipelines and design system tokens shared across 6 teams.</li>
            </ul>
          </div>
        </div>
      </div>
    </li>
  </ol>
</section>
```

**Core Mechanics (wired automatically by [assets/ink-wipe.js](../assets/ink-wipe.js)):**
- `.role-trigger-inner`: `grid-template-columns: minmax(0, 1.35fr) minmax(0, 1.15fr) auto auto`; on hover/focus while closed, `.role-company` shifts `+10px` and text inverts to `#FAFAFC`.
- `.role-plus`: `1.35rem × 1.35rem` crosshair built from `::before` + `::after` (`1.5px` lines). When `.is-open`, `::before` turns `var(--cobalt)` and `::after` rotates from `90deg` to `0deg` with `opacity: 0`, morphing `+` into `−`.
- `.role-panel`: `display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 0.66s var(--spring-ease), visibility 0s linear 0.66s;` -> `.is-open` switches to `1fr; visibility: visible;`. `ink-wipe.js` synchronizes `panel.inert = !isOpen`, `aria-expanded`, and `[data-toggle-all-roles]` label/`aria-pressed` + `#a11y-announcer` announcements.
- `.role-body`: `minmax(0, 4fr) minmax(0, 8fr)` fading in from `translateY(-6px)` (`0.48s var(--ease-out-expo)`). `.role-bullets li::before` renders a `0.65rem × 1.5px` horizontal cobalt dash at `top: 0.78em`.
- **Pure-CSS `<details>` Archive**: With `interpolate-size: allow-keywords` on `:root`, `.archive-details::details-content` transitions `block-size: 0 -> auto`, `opacity: 0 -> 1`, and `content-visibility 0.55s allow-discrete` with zero JS, revealing a 3-column `.archive-grid` (`repeat(3, minmax(0, 1fr))` -> `1fr` at `<= 960px`).
- **Full-Width Invitation Band (`.cv-invite-band` / `.cv-invite-btn`)**: Uses a `3-column` `.cv-invite-inner` (`auto minmax(0, 1fr) auto`), `data-wipe="bottom"` cobalt curtain (`0.58s`), `3.4rem` circular arrow cue that inverts to `#FAFAFC` on hover, and hides `.cv-invite-mark` at `<= 960px`.

### 4.6 Status Beacons & "Now" Editorial Layout

#### 4 Semantic Status Tones

| Tone Class | Light Dot | Dark Dot | Pulse Ring | Pill Tint (`.now-status-pill`) |
| --- | --- | --- | --- | --- |
| `.is-ok` | `#16A34A` | `#16A34A` (`#22C55E` on telemetry) | `2.4s ease-out infinite` | `rgba(22, 163, 74, 0.08)` bg / `0.34` border |
| `.is-amber` | `#D97706` | `#F59E0B` | `2.4s ease-out infinite` | `rgba(217, 119, 6, 0.08)` bg / `0.34` border |
| `.is-muted` | `var(--muted)` | `var(--muted)` | None | Default `--surface` / `--rule-strong` |
| `.is-paused` | `#C23B52` | `#FB7185` | None | `rgba(194, 59, 82, 0.08)` bg / `0.34` border |

```css
.status-dot {
  position: relative;
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  background: var(--muted);
}

.status-dot.is-ok::after,
.status-dot.is-amber::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: inherit;
  pointer-events: none;
  animation: status-dot-pulse 2.4s ease-out infinite;
}

@keyframes status-dot-pulse {
  0%   { transform: scale(1); opacity: 0.55; }
  70%  { transform: scale(2.35); opacity: 0; }
  100% { transform: scale(2.35); opacity: 0; }
}

.status-beacon {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  align-self: flex-start;
  max-width: 100%;
  min-height: 38px;
  padding: 0.4rem 0.9rem 0.4rem 0.8rem;
  border-radius: 999px;
  border: 1px solid var(--rule-strong);
  background: color-mix(in srgb, var(--surface) 90%, var(--bg));
  font-size: 0.86rem;
}
.status-beacon::after { content: ""; position: absolute; inset: -3px; } /* 44px tap height */
```

#### Numbered "Now" Chapters (`.now-chapter`)

Each chapter divides into a `minmax(0, 4.2fr) minmax(0, 7.8fr)` 2-column editorial layout separated by `1px solid var(--rule)`, collapsing to `1fr` at `<= 960px`:
- Left column (`.now-chapter-head`): uppercase monospace `.now-chapter-num` (`01`, `02`, `03` in `var(--cobalt)`, `0.78rem`, `0.1em` tracking) + `.now-chapter-title` (`Bricolage Grotesque` 700, `clamp(1.45rem, 2.4vw, 2rem)`).
- Right column (`.now-items`): hairline-separated `.now-item` stack with `62ch` `.now-item-detail` prose and optional underlined `.now-item-link` external pointers.

---

## 5. Interactive Native `<dialog>` Patterns

Both modals use native `<dialog>` with `dialog.showModal()` (falling back to `setAttribute("open", "")` in legacy environments), backdrop click dismissal (`event.target === dialog`), `cancel` event interception, and focus restoration to the launching control.

### 5.1 Global Command Palette (`Cmd/Ctrl+K`)

#### HTML & ARIA Combobox Contract

```html
<dialog id="cmdk-dialog" class="cmdk-dialog" role="dialog" aria-modal="true" aria-label="Command palette">
  <div class="cmdk-shell">
    <div class="cmdk-search-row">
      <!-- SearchIcon (18px) -->
      <input
        type="text"
        inputmode="search"
        class="cmdk-input"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded="true"
        aria-controls="cmdk-listbox"
        aria-activedescendant="cmdk-opt-0"
        aria-label="Search site and commands"
        placeholder="Search pages, notes, links, palettes..."
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        spellcheck="false"
      />
      <button type="button" class="cmdk-close-btn" aria-label="Close command palette">
        <kbd class="cmdk-kbd">Esc</kbd>
      </button>
    </div>

    <div id="cmdk-listbox" class="cmdk-list" role="listbox" aria-label="Commands and search results">
      <div class="cmdk-group" role="group" aria-labelledby="cmdk-group-jump">
        <div id="cmdk-group-jump" class="cmdk-group-label" aria-hidden="true">Jump to</div>
        <div id="cmdk-opt-0" role="option" aria-selected="true" tabindex="-1" data-cmdk-index="0" class="cmdk-item is-active">
          <span class="cmdk-item-icon" aria-hidden="true"><!-- ArrowRightIcon (15px) --></span>
          <span class="cmdk-item-copy">
            <span class="cmdk-item-title">Notes</span>
            <span class="cmdk-item-sub">Long-form essays and engineering guides</span>
          </span>
        </div>
      </div>
    </div>

    <div class="cmdk-footer">
      <div class="cmdk-hints" aria-hidden="true">
        <span class="cmdk-hint"><kbd class="cmdk-kbd">↑↓</kbd><span>Navigate</span></span>
        <span class="cmdk-hint"><kbd class="cmdk-kbd">↵</kbd><span>Open</span></span>
        <span class="cmdk-hint"><kbd class="cmdk-kbd">Esc</kbd><span>Close</span></span>
      </div>
      <div class="cmdk-footer-meta"><span class="cmdk-footer-note">34 items</span></div>
    </div>
  </div>
</dialog>
```

#### Geometry & Key Styling
- **Desktop**: `margin: min(11vh, 5.5rem) auto auto` (top-anchored so filtering never jumps the input bar), `width: min(calc(100vw - 1.5rem), 40rem)`, `max-height: min(76dvh, 38rem)`, `.cmdk-shell` `border-radius: 20px`, `backdrop-filter: blur(20px)`, `::backdrop` `rgba(11, 12, 16, 0.56)` + `blur(8px)`.
- **Mobile (`<= 640px`)**: `margin: 0.75rem auto auto`, `width: calc(100vw - 1rem)`, `max-height: calc(100dvh - 1.5rem)`, `border-radius: 16px`.
- **Options**: `.cmdk-item` `min-height: 44px`, `border-radius: 11px`; call `event.preventDefault()` on option `mousedown` so clicking never blurs the search `<input>`. Palette entries replace `.cmdk-item-icon` with a 5-stop `.cmdk-swatch` (`48×22px`).

#### Interaction & Ranking Rules
1. **Global Shortcut & Rich-Editor Guard**: Listen for `(metaKey || ctrlKey) && !altKey && !shiftKey && key.toLowerCase() === "k"` plus custom event `ks-open-command-palette`. When closed, ignore the shortcut if `document.activeElement?.closest(".ProseMirror")` or `event.target?.closest(".ProseMirror")` matches so rich-text editors preserve `Cmd+K` for link insertion.
2. **Multi-Token Weighted Scoring**: Split lowercase query by whitespace into `tokens`. Every token must score `> 0` or the item is excluded (`-1`):
   - **Full-query bonus**: exact label `+140`, label prefix `+95`, label substring `+60`, plus optional `item.boost`.
   - **Per-token precedence** (first matching tier wins): label exact `70` -> label prefix `58` -> word-boundary match (preceded by space, `-`, `/`, or `:`) `50` -> mid-label substring `38` -> keyword exact `42` / prefix `34` / substring `24` -> subtitle substring `20` -> badge substring `18` -> ordered character subsequence (`token.length >= 2`) on label or keywords `10`.
3. **Dynamic Group Re-Ranking**: On an empty query, keep canonical group order (`jump`, `actions`, `notes`, `links`, `experience`, `repos`, `palettes`). On a non-empty query, sort groups descending by `bestScore` (breaking ties by canonical order), sort items inside each group descending by `score`, and append a full-text `/search?q=...` fallback group when `trimmedQuery.length >= 2`.
4. **Pointer Jitter Filter (`< 2px`)**: On option `pointermove`, ignore movements where `Math.abs(clientX - lastPointerPos.x) < 2 && Math.abs(clientY - lastPointerPos.y) < 2`. Reset `lastPointerPos = null` on input change and modal open so keyboard `ArrowDown`/`ArrowUp` scrolling never gets hijacked by a stationary cursor underneath.
5. **Live Palette Preview**: Whenever `activeIndex` lands on a palette option (via arrow keys, Home/End, or hover), call `setPreviewPalette(item.paletteId)` from [assets/theme-bootstrap.js](../assets/theme-bootstrap.js). Call `setPreviewPalette(null)` when moving off palette items, closing, canceling, or unmounting.

### 5.2 Contact Dialog & Anti-Scrape Email Pattern

#### Geometry & Hairline Command List

```html
<dialog id="contact-dialog" class="contact-dialog" role="dialog" aria-modal="true" aria-labelledby="contact-dialog-title">
  <div class="contact-dialog-surface">
    <div class="contact-dialog-head">
      <h2 id="contact-dialog-title" class="contact-dialog-title">Get in touch</h2>
      <button type="button" class="contact-dialog-close" aria-label="Close contact dialog">
        <!-- CloseIcon (17px) -->
      </button>
    </div>

    <div class="contact-dialog-list">
      <a href="/call" class="contact-action-row is-call">
        <span class="contact-action-icon is-accent" aria-hidden="true"><!-- CalendarIcon (17px) --></span>
        <span class="contact-action-copy">
          <span class="contact-action-title">Book a 30-min call</span>
          <span class="contact-action-sub">Phone or video · Mon–Fri, 10 AM–5 PM PT</span>
        </span>
        <!-- ChevronRightIcon (16px) -->
      </a>

      <div class="contact-action-row is-email">
        <a href="mailto:hello@example.com" class="contact-action-main">
          <span class="contact-action-icon" aria-hidden="true"><!-- MailIcon (17px) --></span>
          <span class="contact-action-copy">
            <span class="contact-action-title"><span>Send an email</span><!-- ExternalLinkIcon (12.5px) --></span>
            <span class="contact-action-sub is-address">hello@example.com</span>
          </span>
        </a>
        <button type="button" class="contact-action-copy-btn" aria-label="Copy email address">
          <!-- CopyIcon (14px) --><span>Copy</span>
        </button>
      </div>
    </div>

    <p class="contact-dialog-fallback">
      <span>Need another time?</span>
      <a href="mailto:hello@example.com?subject=Quick%20intro%20call" class="contact-fallback-link">Request a call by email</a>
    </p>

    <div class="contact-dialog-links" aria-label="Other ways to connect">
      <a href="https://github.com/acme-labs" class="contact-dialog-quick-link" target="_blank" rel="noopener noreferrer">GitHub</a>
      <a href="https://linkedin.com/in/alex-rivera" class="contact-dialog-quick-link" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a href="/cv" class="contact-dialog-quick-link">CV</a>
    </div>
  </div>
</dialog>
```

- Centered via `margin: auto`, `width: min(calc(100vw - 2rem), 27.5rem)`, `border-radius: 20px`, `min-height: 68px` rows separated by `1px solid var(--rule)`, `44×44px` close & copy controls, monospace `.is-address` (`0.79rem`, `overflow-wrap: anywhere`). At `<= 420px`, icon tiles tighten from `38px` to `34px`.

#### Anti-Scrape Assembly, Top-Layer Clipboard Fallback & Unified Event Hub

```js
// 1. Zero raw emails in SSR HTML: assemble only on user interaction or print
export function assembleContactAddress() {
  return ["hello", "@", "example", ".", "com"].join("");
}

export function assembleMailtoHref(address) {
  return ["mail", "to", ":", address].join("");
}

// 2. Clipboard copy with top-layer <dialog> fallback
// IMPORTANT: When a modal <dialog> is open, browsers make document.body inert,
// blocking textarea.select(). Always pass the open <dialog> as fallbackContainer.
export async function copyTextToClipboard(value, fallbackContainer) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch { /* fall through */ }
  }
  const host = fallbackContainer?.isConnected ? fallbackContainer : document.body;
  const area = document.createElement("textarea");
  area.value = value;
  area.setAttribute("readonly", "");
  area.style.cssText = "position:fixed;opacity:0;";
  host.appendChild(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { ok = false; }
  host.removeChild(area);
  return ok;
}

// 3. Unified global event hub — any trigger (including Cmd+K) opens the single dialog
export const OPEN_CONTACT_EVENT = "ks-open-contact";
export function openContactDialog() {
  window.dispatchEvent(new CustomEvent(OPEN_CONTACT_EVENT));
}
```

For printable resume sheets, populate `[data-print-email-slot]` elements on `window`'s `beforeprint` event and clear them on `afterprint` so printed PDFs display the address without exposing it in static HTML.

---

## 6. Iconography Conventions

All UI icons are lightweight inline Lucide-compatible SVGs — zero icon font downloads and zero runtime SVG sprite overhead:

- **Canvas**: `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, `aria-hidden="true"`.
- **Stroke weight discipline**:
  - `stroke-width="1.75"` — standard across navigation, social, mail, calendar, copy, search, sliders, refresh, download, globe, terminal, external-link, and theme icons.
  - `stroke-width="1.9"` — `CloseIcon` (`×`) for crisp diagonal clarity inside circular close buttons.
  - `stroke-width="2"` — `CheckIcon`, `ChevronLeftIcon`, `ChevronRightIcon`, and mobile palette chevron for sharp confirmation and directional legibility.
- **CSS-only sizing scale** (never hardcode `width`/`height` HTML attributes on UI icons; size via CSS classes):

| Size | Class Examples | Usage |
| --- | --- | --- |
| `12.5px` | `.contact-action-ext` | Subtle inline external-link indicator |
| `13px` | `.cmdk-item-ext` | External indicator inside command rows |
| `14px` | `.contact-action-copy-icon`, `.cmdk-clear-icon`, `.cmdk-status-icon`, `.now-item-ext-icon` | Copy buttons, clear buttons, status bars, inline links |
| `14.5px` | `.contact-dialog-quick-icon` | Dialog footer quick links |
| `15px` | `.theme-icon`, `.cmdk-trigger-icon`, `.cmdk-item-svg`, `.editorial-link-icon`, `.pill-btn-icon` | Controls, pill buttons, command list icons |
| `16px` | `.contact-action-chevron`, `.cv-back-btn svg`, `.mobile-palette-chevron`, `.cmdk-mobile-trigger-icon` | Back arrows, accordions, mobile search |
| `17px` | `.header-social-icon`, `.contact-dialog-close-icon`, `.contact-action-svg` | Header social buttons, dialog close & action tiles |
| `18px` | `.cmdk-search-icon`, `.cv-invite-cue svg`, `.article-lightbox-close-icon` | Primary search input, hero CTA cue, lightbox close |

---

## 7. Complete Responsive, Touch & Print Breakpoint Matrix

### Viewport Breakpoints (Tested Down to `375px` with Zero Overflow)

| Breakpoint | Media Query | Layout & Component Transformations |
| --- | --- | --- |
| **1180px** | `(max-width: 1180px)` | 3-column `.lab-telemetry-grid` stacks dual internal `.telemetry-charts-row.is-dual` to `1fr` |
| **1080px** | `(min-width: 1080px)` | `.article-layout.has-toc` expands to 2-column `minmax(0, 68ch) minmax(14rem, 16.5rem)`; shows sticky `.article-toc` (`top: 6.25rem`); hides `.article-toc-mobile` |
| **980px** | `(min-width: 769px) and (max-width: 980px)` | Compact desktop header: tighter gaps (`0.65rem` / `0.5rem`), `34×34px` social circles (`inset: -5px`), `36×36px` icon-only `.cmdk-trigger` (hides `.cmdk-trigger-kbd`) |
| **960px** | `(max-width: 960px)` | `.identity-strip`, `.worlds-grid`, `.cv-mast-grid`, `.education-layout`, `.now-chapter`, `.role-body`, `.skills-grid`, `.archive-grid`, and `.footer-grid` collapse to `1fr`; `.find-inner` switches to 2-row `auto minmax(0, 1fr)`; `.role-trigger-inner` collapses to `minmax(0, 1fr) auto` (3 rows); `.oss-link` switches to `2rem 1fr auto`; `.cv-invite-mark` hides; `.lab-telemetry-grid` collapses to 2-col |
| **768px** | `(max-width: 768px)` | Desktop nav/social/Cmd+K/palette popover hide; `.mobile-menu-btn` and `.mobile-nav-drawer` activate; `.theme-switcher` expands to `134×44px` (`44×44px` options); `.footer-grid` & footer links center |
| **720px** | `(min-width: 720px)` / `(max-width: 719px)` | Prose `<figure data-align="left|right">` floats at `max-width: min(55%, 100%)` on `>= 720px`, unfloats to `100%` centered blocks on `<= 719px` |
| **640px** | `(max-width: 640px)` | `.cmdk-dialog` switches to `margin: 0.75rem auto auto`, `width: calc(100vw - 1rem)`, `border-radius: 16px`, tighter footer hints |
| **600px** | `(max-width: 600px)` | `.hero` drops `min-height: auto`, removes `.hero-line-3` indent, scales display type (`clamp(2rem, 8.6vw, 3.1rem)` / serif `clamp(2.55rem, 11vw, 3.9rem)`); `.oss-link` hides `.oss-num` and switches to `1fr auto`; `.lab-telemetry-grid` collapses to `1fr`; `.archive-summary` stacks vertically; `.status-beacon` wraps into a `16px`-radius multiline pill; pagination tightens |
| **560px** | `(max-width: 560px)` | Desktop `.palette-popover-grid` switches from 3 columns to 2 columns |
| **420px** | `(max-width: 420px)` | `.contact-dialog` tightens row padding, scales `.contact-action-icon` from `38px` to `34px`, and trims copy button padding |

### Coarse Pointer Touch Hardening (`@media (pointer: coarse)`)

On touch screens and tablets (even above `768px`), every compact desktop control expands physically to `>= 44×44px`:

```css
@media (pointer: coarse) {
  .header-icon-btn,
  .palette-trigger,
  .palette-close-btn { width: 44px; height: 44px; min-width: 44px; min-height: 44px; }
  .appearance-pill { height: auto; min-height: 48px; }
  .theme-switcher { width: 132px; height: 44px; }
  .theme-option,
  .palette-reset-btn,
  .cmdk-trigger,
  .cmdk-clear-btn,
  .cmdk-close-btn,
  .cmdk-retry-btn { min-width: 44px; min-height: 44px; }
  .status-beacon { min-height: 44px; }
}
```

### Monochrome Print Baseline (`@media print`)

```css
@media print {
  @page { margin: 0.55in; }

  :root,
  :root[data-theme="dark"],
  :root[data-theme="light"] {
    color-scheme: light !important;
    --bg: #FFFFFF !important;
    --surface: #FFFFFF !important;
    --ink: #111111 !important;
    --ink-body: #111111 !important;
    --muted: #333333 !important;
    --cobalt: #111111 !important;
    --rule: #CCCCCC !important;
  }

  html { scrollbar-gutter: auto !important; }
  html, body, main {
    background: #FFFFFF !important;
    color: #111111 !important;
    font-size: 9.6pt;
    line-height: 1.42;
    padding-bottom: 0 !important;
  }
  body { display: block !important; min-height: 0 !important; }
  main { flex: none !important; }

  .scroll-thread, .site-header, .header-social, .appearance-control,
  .theme-switcher, .palette-popover, .mobile-menu-btn, .mobile-nav-drawer,
  .contact-dialog, .cmdk-trigger, .cmdk-mobile-trigger, .cmdk-dialog,
  .gravity-backdrop, .lab-aurora, .site-footer {
    display: none !important;
  }
}
```
