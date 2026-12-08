# Motion Choreography, Ink-Wipes & GravityField Canvas

Exact technical specification for the **Kinetic / Slash** motion system matching [assets/tokens.css](../assets/tokens.css), [assets/kinetic.css](../assets/kinetic.css), [assets/ink-wipe.js](../assets/ink-wipe.js), and [assets/gravity-field.js](../assets/gravity-field.js).

---

## 1. Motion Philosophy & Easing Tokens

Kinetic / Slash favors **native CSS choreography first** (`@view-transition`, `animation-timeline: scroll()` / `view()`, CSS `clip-path`, `grid-template-rows`, `interpolate-size`, Houdini `@property`) and keeps JavaScript strictly to fine-pointer physics that CSS cannot compute alone (cursor entry-edge detection, spotlight coordinates, magnetic offset, and the optional HTML5 Canvas starfield).

### Easing Curves (`assets/tokens.css`)

```css
:root {
  /* Primary architectural deceleration: fast launch, long settled arrival */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);

  /* Calibrated physical spring (~2.1% peak overshoot at 42.8%, zero bounce) */
  --spring-ease: linear(
    0, 0.014, 0.056 2.4%, 0.214 5.8%, 0.545 12.6%,
    0.748 18.2%, 0.884 23.8%, 0.964 29.6%, 1.007 35.8%,
    1.021 42.8%, 1.016 51.4%, 1.004 65.2%, 1
  );

  /* Enables pure-CSS height/block-size transitions to `auto` on native <details> */
  interpolate-size: allow-keywords;
}
```

### Duration Bands by Interaction Category

| Category | Duration | Curve | Concrete Selectors |
| --- | --- | --- | --- |
| **Micro state & focus** | `0.14s–0.25s` | `ease` / `--ease-out-expo` | `.cmdk-item` (`0.14s`), `.code-copy-btn` (`0.18s`), hover colors & borders (`0.20s–0.25s`), `.skip-link` (`0.25s`) |
| **Popovers, modals & drawers** | `0.22s–0.42s` | `--ease-out-expo` | `.palette-popover` (`0.22s`), `.cmdk-shell` (`0.24s`), `.contact-dialog-surface` (`0.30s`), `.hamburger-line` (`0.34s`), `.contact-reveal-card` (`0.38s`), `.mobile-nav-drawer` (`0.42s`) |
| **Sliding physical controls** | `0.36s` | `--spring-ease` | `.theme-thumb` segmented slider |
| **Directional ink-wipe curtains** | `0.45s–0.58s` | `--ease-out-expo` | `.pill-btn` (`0.45s`), `.oss-link` (`0.52s`), `.find-row` / `.role-trigger` / `.ks-wipe-row` (`0.54s`), `.cv-invite-btn` (`0.58s`) |
| **Native `<details>` & accordions** | `0.55s–0.66s` | `--ease-out-expo` / `--spring-ease` | `.archive-details::details-content` (`0.55s` expo), `.role-panel` (`0.66s` spring) |
| **Cross-document transitions** | `0.28s` / `0.44s` | `--ease-out-expo` | `page-leave` (`--ks-vt-leave`), `page-enter` (`--ks-vt-enter`) |
| **Ambient loops** | `2.4s` / `14s` | `ease-out` / `ease-in-out` | `status-dot-pulse` (`2.4s infinite`), `aurora-drift` (`14s infinite alternate`) |

---

## 2. Cross-Document View Transitions

Multi-page navigations transition cleanly without an SPA router via `@view-transition`, gated strictly on `prefers-reduced-motion: no-preference`:

```css
.site-header {
  view-transition-name: site-header;
}

main {
  view-transition-name: page-stage;
}

@media (prefers-reduced-motion: no-preference) {
  @view-transition {
    navigation: auto;
  }
}

::view-transition-old(page-stage) {
  animation: page-leave var(--ks-vt-leave, 0.28s) var(--ease-out-expo) both;
}

::view-transition-new(page-stage) {
  animation: page-enter var(--ks-vt-enter, 0.44s) var(--ease-out-expo) both;
}

@keyframes page-leave {
  from { opacity: 1; transform: translateY(0); }
  to   { opacity: 0; transform: translateY(-10px); }
}

@keyframes page-enter {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}
```

- **Pinned header**: Giving `.site-header` its own `view-transition-name` holds navigation chrome completely steady while `main` (`page-stage`) lifts out (`-10px`) and enters (`+16px -> 0`).
- **Tunable speed**: Override `--ks-vt-leave` and `--ks-vt-enter` on `:root` (`data-ks-motion="reduced"` cuts them to `0.14s` / `0.18s`; `data-ks-motion="none"` sets `0.01ms`).
- **Fallback**: Unsupported browsers perform standard instant document navigation with zero visual artifacts.

---

## 3. Pure-CSS Scroll-Driven Choreography

All scroll effects live behind `@supports` feature queries nested with `@media (prefers-reduced-motion: no-preference)`. Zero scroll event listeners are registered in JavaScript.

### 3.1 Root-Scroll Timelines (`@supports (animation-timeline: scroll())`)

```css
/* 2px top reading progress thread */
.scroll-thread {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, var(--cobalt-fill) 0%, var(--scroll-mid) 65%, var(--scroll-end) 100%);
  transform-origin: left center;
  transform: scaleX(0);
  z-index: 95;
  pointer-events: none;
}

@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    .scroll-thread {
      animation: thread-grow linear both;
      animation-timeline: scroll(root block);
    }

    @keyframes thread-grow {
      from { transform: scaleX(0); }
      to   { transform: scaleX(1); }
    }

    /* Opposing horizontal hero parallax (±3vw across the first 72vh of scroll) */
    .hero-line-1 {
      animation: slide-left-scroll linear both;
      animation-timeline: scroll(root block);
      animation-range: 0px 72vh;
    }

    .hero-line-3 {
      animation: slide-right-scroll linear both;
      animation-timeline: scroll(root block);
      animation-range: 0px 72vh;
    }

    /* Optional accent pill expansion across 0px..65vh */
    .hero-line-2 .chromatic-pill-shell {
      animation: pill-scroll-bloom linear both;
      animation-timeline: scroll(root block);
      animation-range: 0px 65vh;
    }

    @keyframes slide-left-scroll {
      from { transform: translate3d(0, 0, 0); }
      to   { transform: translate3d(-3vw, 0, 0); }
    }

    @keyframes slide-right-scroll {
      from { transform: translate3d(0, 0, 0); }
      to   { transform: translate3d(3vw, 0, 0); }
    }

    @keyframes pill-scroll-bloom {
      from { transform: scaleX(1); }
      to   { transform: scaleX(1.08); }
    }
  }
}
```

### 3.2 Viewport-Entry Timelines (`@supports (animation-timeline: view())`)

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    /* Tonal feature chapter un-rounds from a 36px architectural frame to full-bleed */
    .dark-chapter {
      animation: chapter-emerge linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 24%;
    }

    @keyframes chapter-emerge {
      from { transform: scale(0.955); border-radius: 36px; }
      to   { transform: scale(1); border-radius: 0px; }
    }

    /* Open-source showcase rows glide gently upward on viewport entry */
    .oss-row {
      animation: row-glide-in linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 24%;
    }

    @keyframes row-glide-in {
      from { opacity: 0.42; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  }
}
```

**Clean No-Support Fallback:** Because the resting base styles keep `.dark-chapter` at `transform: none; border-radius: 0` and `.oss-row` at `opacity: 1; transform: none`, browsers without `scroll()`/`view()` render crisp, fully visible static geometry without ever trapping elements at partial opacity.

---

## 4. Houdini `@property` Aurora & Fine-Pointer Micro-Interactions

### 4.1 Animated Houdini Gradient Aurora

Registering `--aurora-angle` and `--aurora-pos` with CSS `@property` lets the browser interpolate angle and radial-position tokens smoothly inside a multi-layered `.lab-aurora` wash:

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

@keyframes aurora-drift {
  0%   { --aurora-angle: 118deg; --aurora-pos: 24%; }
  50%  { --aurora-angle: 168deg; --aurora-pos: 74%; }
  100% { --aurora-angle: 224deg; --aurora-pos: 38%; }
}
```

`.lab-aurora` composites 3 palette-driven layers behind `filter: blur(74px)` at `opacity: var(--dark-aurora-opacity)` (scaled by `--ks-aurora-scale`, `0` disables completely):
1. **Cursor spotlight radial**: `ellipse 40% 58% at var(--lab-x, 52%) var(--lab-y, 42%)` (`--aurora-c2` -> `--aurora-c1` transparent).
2. **Drifting radial core**: `ellipse 58% 54% at var(--aurora-pos, 32%) 42%` (`--aurora-c1` -> `--aurora-c3` -> `--aurora-fade-rgb` transparent).
3. **Rotating linear wash**: `var(--aurora-angle, 132deg)` (`--aurora-c1` -> `--aurora-c2` -> `--aurora-c4`).

### 4.2 Fine-Pointer Spotlight & Magnetic Navigation (`assets/ink-wipe.js`)

Both micro-interactions are strictly gated by `window.matchMedia("(hover: hover) and (pointer: fine)").matches` **and** `!prefersReducedMotion()`, and react live when either media query changes:

- **`.lab-stage` Spotlight (`--lab-x`, `--lab-y`)**: On delegated passive `pointermove`, calculates normalized percentage coordinates `((clientX - rect.left) / rect.width) * 100` (`.toFixed(1) + "%"`) and writes `--lab-x` / `--lab-y` directly to the stage element.
- **`.nav-link` Magnetic Pull (`--mag-x`, `--mag-y`)**: Computes signed offset from the link's center `((clientX - rect.left) / rect.width - 0.5) * magStrengthX` and `((clientY - rect.top) / rect.height - 0.5) * magStrengthY`. With default `magneticStrength: { x: 6, y: 4 }`, pull reaches **`±3px` horizontally and `±2px` vertically** at the link edges (`transform: translate3d(var(--mag-x, 0px), var(--mag-y, 0px), 0)`). On `pointerout` (ignoring internal child hops via `navLink.contains(relatedTarget)`), both reset to `0px`.

### `mountKineticInteractions(options)` API (`assets/ink-wipe.js`)

| Option | Default | Description |
| --- | --- | --- |
| `root` | `document` | Delegation scope (`Document`, `HTMLElement`, or `ShadowRoot`) |
| `directionalWipe` | `true` | Enable `pointerover` cursor-half `"top" | "bottom"` detection |
| `magneticNav` | `true` | Enable fine-pointer magnetic pull on nav links |
| `spotlight` | `true` | Enable fine-pointer `--lab-x`/`--lab-y` tracking on spotlight stages |
| `accordion` | `true` | Enable delegated accordion toggle, `inert` sync, and expand/collapse-all |
| `wipeSelector` | `"[data-wipe]"` | Target elements receiving dynamic `data-wipe` updates |
| `wipeSkipSelector` | `".role-item.is-open"` | Ancestor selector where entry-edge recalculation is skipped |
| `magneticSelector` | `".nav-link"` | Elements receiving `--mag-x` / `--mag-y` |
| `magneticStrength` | `{ x: 6, y: 4 }` | Total travel span (`±3px` X, `±2px` Y at edges) |
| `spotlightSelector` | `".lab-stage"` | Containers receiving `--lab-x` / `--lab-y` percentages |
| `accordionItemSelector` | `".role-item"` | Accordion item wrapper |
| `accordionTriggerSelector` | `"[data-role-trigger]"` | Individual toggle button selector |
| `accordionPanelSelector` | `".role-panel"` | Collapsible panel selector (receives `inert` when closed) |
| `accordionToggleAllSelector` | `"[data-toggle-all-roles]"` | Bulk expand/collapse button selector |
| `accordionOpenClass` | `"is-open"` | Class toggled on open items and panels |
| `expandAllLabel` / `collapseAllLabel` | `"Expand all roles"` / `"Collapse roles"` | Button label toggled automatically |
| `expandedStatus` / `collapsedStatus` | `"All roles expanded."` / `"All roles collapsed."` | Live-region announcements |
| `onStatus` | Writes to `#a11y-announcer` | Optional custom announcement callback |

Returns a `() => void` teardown function that detaches every listener cleanly.

---

## 5. Directional `clip-path` Ink-Wipe Curtains

### Stacking Contract & Exact `clip-path` Geometry

Every wipe surface establishes an isolated stacking context so its `::before` accent curtain paints cleanly behind text without leaking outside rounded corners or overflowing siblings:

```css
.ks-wipe-row,
[data-ink-wipe-surface] {
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

.ks-wipe-row::before,
[data-ink-wipe-surface]::before {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--ks-wipe-bg, var(--cobalt-fill));
  z-index: -1;
  clip-path: inset(100% 0 0 0); /* Default bottom entry */
  transition: clip-path 0.54s var(--ease-out-expo);
  pointer-events: none;
}

.ks-wipe-row[data-wipe="top"]::before,
[data-ink-wipe-surface][data-wipe="top"]::before    { clip-path: inset(0 0 100% 0); }

.ks-wipe-row[data-wipe="bottom"]::before,
[data-ink-wipe-surface][data-wipe="bottom"]::before { clip-path: inset(100% 0 0 0); }

.ks-wipe-row[data-wipe="left"]::before,
[data-ink-wipe-surface][data-wipe="left"]::before   { clip-path: inset(0 100% 0 0); }

.ks-wipe-row:hover::before,
.ks-wipe-row:focus-visible::before,
.ks-wipe-row:has(:focus-visible)::before,
[data-ink-wipe-surface]:hover::before,
[data-ink-wipe-surface]:focus-visible::before,
[data-ink-wipe-surface]:has(:focus-visible)::before {
  clip-path: inset(0 0 0 0);
}
```

*(Note: On native `<button>` wipe surfaces such as `.cv-invite-btn` and `.role-trigger`, `::before` sits at `z-index: 0` while the inner grid wrapper sits at `position: relative; z-index: 1`.)*

### Cursor-Half Entry Detection, Focus Safety & No-JS Fallback

1. **Cursor-half detection (`pointerover`)**: When the pointer enters any `[data-wipe]` target from outside (`!(related instanceof Node && wipeTarget.contains(related))`) and not inside `wipeSkipSelector` (open accordions), `ink-wipe.js` computes:
   ```js
   const rect = wipeTarget.getBoundingClientRect();
   wipeTarget.dataset.wipe =
     event.clientY - rect.top < rect.height / 2 ? "top" : "bottom";
   ```
   Entering from the top drops the curtain downward (`inset(0 0 100% 0) -> inset(0 0 0 0)`); entering from the bottom sweeps it upward (`inset(100% 0 0 0) -> inset(0 0 0 0)`).
2. **Keyboard focus without text jitter**: `.find-row:has(.find-title:focus-visible)::before` and `.ks-wipe-row:has(:focus-visible)::before` trigger the full-row fill on Tab focus, while the `+8px` title nudge is gated with `:not(:focus-visible)` (`.find-row:hover .find-title:not(:focus-visible) .find-title-text`) so the focus ring stays rock-solid.
3. **Graceful no-JS fallback**: Emit `data-wipe="bottom"` directly in SSR HTML. Without JS, hovering or focusing smoothly sweeps the curtain upward from the bottom edge.
4. **Opt-in custom surface recipe**:
   ```html
   <a href="/work/edge-router" class="ks-wipe-row" data-wipe="bottom" style="--ks-wipe-bg: var(--oss-wipe-bg);">
     <span>Edge Router Architecture</span>
   </a>
   ```

---

## 6. GravityField Interactive Physics Canvas (`assets/gravity-field.js`)

An unboxed, full-bleed HTML5 Canvas constellation field that sits behind hero typography (`z-index: 0`), respects a Gaussian quiet zone over display text, reacts live to all 21 palettes in Light and Dark mode, and pauses automatically when off-screen or backgrounded.

### 6.1 DOM Skeleton & Radial Feather Mask

```html
<section class="hero">
  <div class="gravity-backdrop" aria-hidden="true">
    <canvas class="gravity-canvas"></canvas>
  </div>
  <div class="container hero-content">...</div>
</section>
```

```css
.gravity-backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  -webkit-mask-image: radial-gradient(
    ellipse 104% 90% at 54% 46%,
    #000 54%,
    rgba(0, 0, 0, 0.76) 78%,
    transparent 100%
  );
  mask-image: radial-gradient(
    ellipse 104% 90% at 54% 46%,
    #000 54%,
    rgba(0, 0, 0, 0.76) 78%,
    transparent 100%
  );
}

.gravity-canvas {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
```

### 6.2 Deterministic 2D R2 Star Placement & Prominence Tiers

Instead of `Math.random()` (which creates awkward clumps and layout jitter), `createStarSpecs(count = 82)` uses the **2D R2 low-discrepancy quasirandom sequence** derived from the plastic constant $\phi_2$:

- **Constants**: `R2_G = 1.324717957244746`, `R2_A1 = 1 / R2_G`, `R2_A2 = 1 / (R2_G * R2_G)`.
- **Base coordinates** for index `i ∈ [0, count - 1]`:
  - `u = (0.31 + R2_A1 * (i + 1)) % 1`
  - `v = (0.57 + R2_A2 * (i + 1)) % 1`
- **Rightward density bias**: `uBiased = 0.72 * u + 0.28 * Math.pow(u, 0.62)`, mapped into safe margins `hx ∈ [0.04, 0.96]` (`0.04 + uBiased * 0.92`) and `hy ∈ [0.06, 0.92]` (`0.06 + v * 0.86`). This keeps stars organically denser on the open right side while still spanning the full hero width.
- **4 Prominence Tiers**:

| Tier | Rule | Base Radius (`px`) | Brightness Multiplier | Outer Halo at Rest |
| --- | --- | --- | --- | --- |
| **3 (Anchor)** | `i % 13 === 0` | `2.65` | `1.00` | Always (`radius >= 1.9`) |
| **2 (Primary)** | `i % 5 === 0` | `2.00` | `0.88` | Always (`radius >= 1.9`) |
| **1 (Secondary)** | `i % 2 === 0` | `1.50` | `0.78` | When heated (`heat > 0.14`) |
| **0 (Ambient)** | Otherwise | `1.10` | `0.66` | When heated (`heat > 0.14`) |

- **Ambient drift & twinkle**: `phase = i * 0.73`, `driftSpeed = 0.28 + (i % 7) * 0.055` rad/s, `driftAmp = 2.2 + (i % 4) * 1.1` px:
  - `baseX = hx * width + Math.cos(t * driftSpeed + phase) * driftAmp`
  - `baseY = hy * height + Math.sin(t * driftSpeed * 0.85 + phase) * driftAmp`
  - `twinkle = isStatic ? 1 : 0.9 + Math.sin(t * 1.9 + phase) * 0.12`

### 6.3 2D Gaussian Headline Quiet-Zone Attenuation

To keep left-aligned hero headlines effortless to read without enclosing the canvas in a box, each star's opacity is attenuated inside an elliptical 2D Gaussian quiet zone:

- **Default config (`DEFAULT_QUIET_ZONE`)**: `{ x: 0.27, y: 0.4, rx: 0.28, ry: 0.27, strength: 0.56 }`.
- **Base attenuation**:
  ```js
  const qx = (xNorm - quietZone.x) / quietZone.rx;
  const qy = (yNorm - quietZone.y) / quietZone.ry;
  const quiet = Math.exp(-(qx * qx + qy * qy));
  const zoneAlpha = Math.max(0, 1 - quiet * quietZone.strength);
  ```
- **Energized hover lift**: When the cursor sweeps across the headline region, heated stars partially reclaim brightness via `effectiveZone = Math.min(1, st.zoneAlpha + heat * 0.28)` — quiet at rest, responsive under interaction.

### 6.4 Physics Integration Constants

| Parameter | Exact Formula / Value | Role |
| --- | --- | --- |
| **Frame delta clamp** | `dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))` | Prevents integration spikes after tab switches |
| **Autonomous Lissajous orbit** | `targetX = w * (0.58 + sin(t * 0.42) * 0.24)`<br>`targetY = h * (0.45 + cos(t * 0.67) * 0.18)` | Smooth figure-eight idle attractor when pointer is outside `host` |
| **Attractor chase ease** | `ease = 1 - Math.exp(-dt * (hovering ? 11 : 4))` | Responsive follow on hover (`11`), silky handover to orbit (`4`) |
| **Gravity well radius** | `Math.max(175, Math.min(270, width * 0.21))` | Active interaction zone (`170..265` on static reduced-motion frame) |
| **Restoring spring** | `fx = -st.ox * 16`, `fy = -st.oy * 16` | Pulls displaced stars cleanly back to their drifting home |
| **Gravity well pull** | `heat = 1 - dist / wellRadius`; `pull = heat * 220` | Radial attraction toward the attractor (`dist < wellRadius`) |
| **Tangential orbital swirl** | `swirl = heat * 48` | Adds subtle clockwise swirl (`-(dy/dist)*swirl`, `+(dx/dist)*swirl`) |
| **Click shockwave** | Initial `radius = 10`, `maxRadius = clamp(w * 0.34, 240, 460)`, speed `420 px/s`, band `\|sDist - r\| < 34px`, outward impulse `(1 - band / 34) * 520`, heat floor `max(heat, 0.85)` | Ignored on interactive elements (`a, button, input, select, textarea, label, [role='button'], [role='radio']`) |
| **Exponential damping** | `damping = Math.exp(-dt * 7.5)` | Applied to `(vx + fx * dt) * damping` each tick |
| **Hard offset clamp** | `maxOffset = 46` CSS px | Prevents stars from drifting permanently out of composition |

### 6.5 Four-Pass Canvas Render Pipeline

Each animation frame clears the canvas and executes four ordered passes (short-circuiting immediately if `intensity <= 0`):

1. **Pass 1 — Radial Well Glow**: Draws a radial gradient of radius `clamp(width * 0.18, 150, 235)` at `(attractorX, attractorY)` using `wellCore` (`0%`) -> `wellOuter * 0.42` (`46%`) -> transparent (`100%`). Peak alpha is `(isDark ? (hovering ? 0.17 : 0.11) : (hovering ? 0.11 : 0.07)) * intensity`.
2. **Pass 2 — Constellation Edges**: Pairwise scan (`O(N²)` over `82` stars = `3,321` pairs) with `ctx.lineCap = "round"` and early `distSq > wellEdgeDist²` rejection:
   - `ambientDist = clamp(width * 0.112, 94, 148)` and `wellEdgeDist = clamp(width * 0.145, 128, 192)`.
   - **Hot edges** (`maxHeat > 0.1`, capped at `42` edges/frame): blends `lineSoft -> lineHot`, `lineWidth = 0.8 + maxHeat * 0.55`, dark baseAlpha `0.54` / light `0.42`, quiet-zone lift `+ maxHeat * 0.28`.
   - **Ambient edges** (`dist < ambientDist`, degree-limited to `< 3` edges per node via `Uint8Array`): `lineWidth = 0.8`, alpha `ambientFade * (isDark ? 0.23 : 0.17) * zoneFactor * intensity`.
   - Any edge with `alpha <= 0.015` is culled before stroking.
3. **Pass 3 — Dual-Stroke Shockwave Rings** (zero DOM allocation): For each active wave, `fade = max(0, 1 - radius / maxRadius)`, `alpha = fade² * (isDark ? 0.68 : 0.44) * intensity`. Strokes a crisp `1.5px` core circle at `alpha` plus a `5px` halo circle at `alpha * 0.35`.
4. **Pass 4 — Heat-Colored Stars, Radial Halos & Bright Inner Cores**:
   - **Two-segment color ramp**: `heat <= 0.45` interpolates `starIdle -> starMid` (`heat / 0.45`); `heat > 0.45` interpolates `starMid -> starHot` (`(heat - 0.45) / 0.55`).
   - **Radius**: `r = st.radius * (twinkle + heat * 0.44)`.
   - **Alpha**: `(isDark ? 0.46 + brightness * 0.36 + heat * 0.24 : 0.34 + brightness * 0.32 + heat * 0.32) * effectiveZone * intensity`.
   - **Outer halo**: Drawn when `st.radius >= 1.9 || heat > 0.14`, with `haloRadius = r * (3.2 + heat * 2.2)` and `haloAlpha = (isDark ? 0.26 : 0.18) * (0.45 + heat * 0.9) * effectiveZone * intensity`.
   - **Inner hot core**: Drawn when `heat > 0.45` using `starHot` at `min(0.95, alpha * 1.15)` and radius `max(0.7, r * 0.42)`.

### 6.6 Palette Reactivity & Performance Lifecycle

- **CSS variable binding**: Reads `--bg`, `--ink`, `--muted`, `--cobalt`, `--grav-star-idle`, `--grav-star-mid`, `--grav-star-hot`, `--grav-line-soft`, `--grav-line-hot`, and `--grav-shockwave` via `getComputedStyle(document.documentElement)`.
- **Rec. 709 dark detection**: Computes `0.2126 * bg.r + 0.7152 * bg.g + 0.0722 * bg.b < 128` so light/dark contrast scaling stays accurate even under custom user stylesheets without `data-theme`.
- **Live refresh triggers**: `MutationObserver` watching `<html>` (`data-theme`, `data-resolved-theme`, `data-palette`, `data-default-palette`, `style`, `class`), `window` custom event `ks-appearance-change` (configurable via `appearanceEvent`), and `prefers-color-scheme: dark` media query changes.
- **Zero layout thrash & auto-pause**:
  - DPR capped at `2` (`Math.min(window.devicePixelRatio || 1, 2)`).
  - `ResizeObserver` resizes the backing buffer (zero `getBoundingClientRect()` calls inside `tick`).
  - `IntersectionObserver` (`threshold: 0.01`) and `document` `visibilitychange` cancel `requestAnimationFrame` the instant the hero scrolls out of view or the tab backgrounds.
  - Under `prefers-reduced-motion: reduce`, renders a single calm static constellation frame (`resetToStatic()` with `attractor = (0.68w, 0.42h)` and `heat * 0.42`) and never starts `requestAnimationFrame`.

### 6.7 `mountGravityField(canvas, options)` API & Flair Presets

| Option | Default | Description |
| --- | --- | --- |
| `host` | `canvas.closest(".hero") \|\| canvas.parentElement` | Element listening for `pointermove`, `pointerleave`, and `click` |
| `starCount` | `82` | Number of deterministic R2 constellation nodes |
| `enablePointer` | `true` | Follow cursor inside `host`; `false` locks to autonomous Lissajous orbit |
| `enableShockwaves` | `true` | Emit canvas click shockwaves on non-interactive hero clicks |
| `intensity` | `1` | Global alpha multiplier (`0` clears canvas cleanly) |
| `quietZone` | `{ x: 0.27, y: 0.4, rx: 0.28, ry: 0.27, strength: 0.56 }` | 2D Gaussian headline attenuation; pass `null` or `false` to disable |
| `maxOffset` | `46` | Maximum spring displacement in CSS pixels |
| `appearanceEvent` | `"ks-appearance-change"` | Custom `window` event name triggering palette re-read |

#### Recommended Flair Presets

| Preset | Options | Best For |
| --- | --- | --- |
| **Subtle Ambient (Level 1–2)** | `{ starCount: 48, intensity: 0.65, enableShockwaves: false, maxOffset: 28 }` | Editorial publications, documentation hubs |
| **Balanced Default (Level 2–3)** | `{}` (`starCount: 82, intensity: 1, enablePointer: true, enableShockwaves: true, maxOffset: 46`) | Portfolio or studio hero with left-aligned headline |
| **Dramatic Studio (Level 3)** | `{ starCount: 104, intensity: 1.15, maxOffset: 56, quietZone: { strength: 0.44 } }` | Dark-mode launch pages and creative showcases |
| **Centered Hero** | `{ starCount: 72, quietZone: { x: 0.5, y: 0.46, rx: 0.34, ry: 0.26, strength: 0.62 } }` | Centered display typography layouts |
| **Zero-Click Ambient** | `{ starCount: 56, intensity: 0.72, enablePointer: false, enableShockwaves: false }` | Calm autonomous motion without cursor capture |

---

## 7. Reduced-Motion & Programmatic Motion Levels

Control motion intensity declaratively via `data-ks-motion` on `<html>` without stripping `kinetic.css`, while always honoring the visitor's OS `prefers-reduced-motion: reduce` setting:

| Behavior | Default (Full Kinetic) | `:root[data-ks-motion="reduced"]` (Level 1) | `:root[data-ks-motion="none"]` (Level 0) | `@media (prefers-reduced-motion: reduce)` |
| --- | --- | --- | --- | --- |
| **`html` scroll-behavior** | `smooth` | `smooth` | `auto` | `auto` |
| **View Transitions (`--ks-vt-*`)** | `0.28s` / `0.44s` | `0.14s` / `0.18s` | `0.01ms` / `0.01ms` | `@view-transition` skipped; `0.01ms` |
| **`.scroll-thread` progress bar** | Animates `scaleX(0 -> 1)` | Active | Disabled (`scaleX(0)`) | Disabled (`scaleX(0)`) |
| **Hero parallax & `.dark-chapter` / `.oss-row` scroll animations** | Active (`±3vw`, `36px -> 0px`, `20px -> 0px`) | Disabled (`animation: none`, `transform: none`, `opacity: 1`, `border-radius: 0`) | Disabled (`animation: none`, `transform: none`, `opacity: 1`, `border-radius: 0`) | Disabled (`transform: none`, `opacity: 1`, `border-radius: 0`) |
| **Directional ink-wipe curtains** | Full directional `0.45s–0.58s` | Preserved (instant-feel tactile accent) | Collapsed to `0.01ms` | Collapsed to `0.01ms` |
| **Status pulse rings (`::after`)** | `2.4s ease-out infinite` | Active | Collapsed to `0.01ms` | Hidden (`display: none`) |
| **`ink-wipe.js` spotlight & magnetic nav** | Fine pointer only | Fine pointer (or pass `magneticNav: false`) | Pass `{ magneticNav: false, spotlight: false }` | Halted automatically via `matchMedia` |
| **`GravityField` canvas** | 60fps physics loop | Omit canvas or set `intensity: 0.6` | Omit canvas | Single static constellation frame (`drawFrame(0, true)`) |
