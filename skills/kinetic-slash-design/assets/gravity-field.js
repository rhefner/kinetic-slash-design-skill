/**
 * Kinetic Slash Design System — Interactive Constellation Gravity Field
 *
 * Framework-agnostic HTML5 Canvas physics backdrop featuring:
 * - 82-star 2D R2 low-discrepancy quasirandom layout (plastic constant phi_2)
 * - 4 prominence tiers with ambient drift and subtle sinusoidal twinkle
 * - Gaussian headline quiet-zone attenuation for effortless left-column contrast
 * - Spring-restoring gravity well with swirl torque and autonomous Lissajous orbit
 * - Click shockwaves drawn directly on canvas with zero DOM allocation
 * - Live CSS custom-property reactivity across light, dark, and all 21 palettes
 * - DPR scaling (capped at 2), ResizeObserver, IntersectionObserver + visibility
 *   auto-pause, and prefers-reduced-motion static frame rendering
 */

/**
 * @typedef {Object} StarSpec
 * @property {number} hx - Normalized horizontal home coordinate in [0.04, 0.96]
 * @property {number} hy - Normalized vertical home coordinate in [0.06, 0.92]
 * @property {number} radius - Base star radius in CSS pixels
 * @property {number} brightness - Base visual prominence multiplier
 * @property {number} phase - Phase offset for subtle twinkle and ambient drift
 * @property {number} driftSpeed - Ambient drift speed (rad/s)
 * @property {number} driftAmp - Ambient drift radius in CSS pixels
 */

/**
 * @typedef {StarSpec & {
 *   x: number,
 *   y: number,
 *   ox: number,
 *   oy: number,
 *   vx: number,
 *   vy: number,
 *   heat: number,
 *   zoneAlpha: number
 * }} StarState
 */

/**
 * @typedef {Object} Shockwave
 * @property {number} x
 * @property {number} y
 * @property {number} radius
 * @property {number} maxRadius
 */

/**
 * @typedef {Object} Rgb
 * @property {number} r
 * @property {number} g
 * @property {number} b
 */

/**
 * @typedef {Object} FieldPalette
 * @property {boolean} isDark
 * @property {Rgb} starIdle
 * @property {Rgb} starMid
 * @property {Rgb} starHot
 * @property {Rgb} lineSoft
 * @property {Rgb} lineHot
 * @property {Rgb} wellCore
 * @property {Rgb} wellOuter
 * @property {Rgb} shockwave
 */

/**
 * @typedef {Object} QuietZoneConfig
 * @property {number} [x=0.27] - Normalized horizontal center (0..1)
 * @property {number} [y=0.4] - Normalized vertical center (0..1)
 * @property {number} [rx=0.28] - Normalized horizontal Gaussian radius
 * @property {number} [ry=0.27] - Normalized vertical Gaussian radius
 * @property {number} [strength=0.56] - Attenuation strength (0 disables quiet zone)
 */

/**
 * @typedef {Object} GravityFieldOptions
 * @property {HTMLElement | null} [host] - Interactive pointer/click container (defaults to `canvas.closest(".hero") || canvas.parentElement`)
 * @property {number} [starCount=82] - Number of constellation nodes
 * @property {boolean} [enablePointer=true] - Follow pointer inside `host`; `false` uses pure autonomous Lissajous orbit
 * @property {boolean} [enableShockwaves=true] - Emit radial shockwaves on non-interactive clicks inside `host`
 * @property {number} [intensity=1] - Global alpha multiplier for stars, edges, halos, glow, and shockwaves
 * @property {QuietZoneConfig | null | false} [quietZone] - Gaussian attenuation region protecting headline copy
 * @property {number} [maxOffset=46] - Maximum spring displacement in CSS pixels around each star's drifting home
 * @property {string} [appearanceEvent="ks-appearance-change"] - Custom window event fired on theme/palette changes
 */

export const GRAVITY_COUNT = 82;

/** @type {Readonly<Required<QuietZoneConfig>>} */
export const DEFAULT_QUIET_ZONE = Object.freeze({
  x: 0.27,
  y: 0.4,
  rx: 0.28,
  ry: 0.27,
  strength: 0.56,
});

// 2D R2 low-discrepancy quasirandom constants (plastic constant phi_2)
const R2_G = 1.324717957244746;
const R2_A1 = 1 / R2_G;
const R2_A2 = 1 / (R2_G * R2_G);

/**
 * Generates deterministic R2 quasirandom star specifications with gentle
 * rightward density weighting and 4 prominence tiers.
 *
 * @param {number} [count=GRAVITY_COUNT]
 * @returns {StarSpec[]}
 */
export function createStarSpecs(count = GRAVITY_COUNT) {
  const safeCount = Math.max(
    0,
    Math.floor(Number.isFinite(count) ? count : GRAVITY_COUNT)
  );
  /** @type {StarSpec[]} */
  const stars = [];
  for (let i = 0; i < safeCount; i += 1) {
    const u = (0.31 + R2_A1 * (i + 1)) % 1;
    const v = (0.57 + R2_A2 * (i + 1)) % 1;

    // Gentle rightward density weighting while spanning 4%..96% of full hero width
    const uBiased = 0.72 * u + 0.28 * Math.pow(u, 0.62);
    const hx = Math.max(0.04, Math.min(0.96, 0.04 + uBiased * 0.92));
    const hy = Math.max(0.06, Math.min(0.92, 0.06 + v * 0.86));

    const tier = i % 13 === 0 ? 3 : i % 5 === 0 ? 2 : i % 2 === 0 ? 1 : 0;
    const radius =
      tier === 3 ? 2.65 : tier === 2 ? 2.0 : tier === 1 ? 1.5 : 1.1;
    const brightness =
      tier === 3 ? 1.0 : tier === 2 ? 0.88 : tier === 1 ? 0.78 : 0.66;

    stars.push({
      hx,
      hy,
      radius,
      brightness,
      phase: i * 0.73,
      driftSpeed: 0.28 + (i % 7) * 0.055,
      driftAmp: 2.2 + (i % 4) * 1.1,
    });
  }
  return stars;
}

/**
 * @returns {boolean}
 */
function prefersReducedMotion() {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * @param {string} raw
 * @param {Rgb} fallback
 * @returns {Rgb}
 */
function parseRgb(raw, fallback) {
  const value = raw.trim();
  if (!value) return fallback;

  if (value.startsWith("#")) {
    const hex = value.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const r = Number.parseInt(hex[0] + hex[0], 16);
      const g = Number.parseInt(hex[1] + hex[1], 16);
      const b = Number.parseInt(hex[2] + hex[2], 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return { r, g, b };
      }
    } else if (hex.length === 6 || hex.length === 8) {
      const r = Number.parseInt(hex.slice(0, 2), 16);
      const g = Number.parseInt(hex.slice(2, 4), 16);
      const b = Number.parseInt(hex.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return { r, g, b };
      }
    }
    return fallback;
  }

  const nums = value.match(/\d+(?:\.\d+)?/g);
  if (nums && nums.length >= 3) {
    return {
      r: Math.max(0, Math.min(255, Math.round(Number(nums[0])))),
      g: Math.max(0, Math.min(255, Math.round(Number(nums[1])))),
      b: Math.max(0, Math.min(255, Math.round(Number(nums[2])))),
    };
  }

  return fallback;
}

/**
 * @param {Rgb} a
 * @param {Rgb} b
 * @param {number} t
 * @returns {Rgb}
 */
function mixRgb(a, b, t) {
  const clamped = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(a.r + (b.r - a.r) * clamped),
    g: Math.round(a.g + (b.g - a.g) * clamped),
    b: Math.round(a.b + (b.b - a.b) * clamped),
  };
}

/**
 * @param {Rgb} c
 * @param {number} alpha
 * @returns {string}
 */
function rgba(c, alpha) {
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

/**
 * Reads active theme and palette CSS custom properties from `<html>`.
 * @returns {FieldPalette}
 */
function readFieldPalette() {
  const styles = window.getComputedStyle(document.documentElement);
  /** @param {string} prop */
  const read = (prop) => styles.getPropertyValue(prop).trim();

  const bg = parseRgb(read("--bg"), { r: 250, g: 250, b: 252 });
  const ink = parseRgb(read("--ink"), { r: 11, g: 12, b: 16 });
  const muted = parseRgb(read("--muted"), { r: 90, g: 98, b: 115 });
  const cobalt = parseRgb(read("--cobalt"), { r: 30, g: 58, b: 255 });

  const luminance = 0.2126 * bg.r + 0.7152 * bg.g + 0.0722 * bg.b;
  const isDark = luminance < 128;

  const defaultIdle = isDark
    ? mixRgb(cobalt, muted, 0.32)
    : mixRgb(cobalt, muted, 0.24);
  const defaultMid = cobalt;
  const defaultHot = isDark
    ? mixRgb(cobalt, ink, 0.55)
    : mixRgb(cobalt, ink, 0.22);

  const starIdle = parseRgb(read("--grav-star-idle"), defaultIdle);
  const starMid = parseRgb(read("--grav-star-mid"), defaultMid);
  const starHot = parseRgb(read("--grav-star-hot"), defaultHot);
  const lineSoft = parseRgb(
    read("--grav-line-soft"),
    isDark ? starMid : starIdle
  );
  const lineHot = parseRgb(read("--grav-line-hot"), starHot);
  const shockwave = parseRgb(read("--grav-shockwave"), cobalt);

  return {
    isDark,
    starIdle,
    starMid,
    starHot,
    lineSoft,
    lineHot,
    wellCore: cobalt,
    wellOuter: starMid,
    shockwave,
  };
}

/**
 * Computes Gaussian attenuation multiplier for a normalized coordinate.
 * @param {number} xNorm
 * @param {number} yNorm
 * @param {Required<QuietZoneConfig>} quietZone
 * @returns {number}
 */
function computeZoneAlpha(xNorm, yNorm, quietZone) {
  if (quietZone.strength <= 0 || quietZone.rx <= 0 || quietZone.ry <= 0) {
    return 1;
  }
  // Soften points behind display typography so headline contrast stays effortless
  const qx = (xNorm - quietZone.x) / quietZone.rx;
  const qy = (yNorm - quietZone.y) / quietZone.ry;
  const quiet = Math.exp(-(qx * qx + qy * qy));
  return Math.max(0, 1 - quiet * quietZone.strength);
}

/**
 * Mounts the interactive GravityField physics engine onto a `<canvas>` element.
 * Calling `mountGravityField(canvas)` with no options runs the exact default
 * 82-star hero constellation configuration.
 *
 * @param {HTMLCanvasElement | null | undefined} canvas
 * @param {GravityFieldOptions} [options]
 * @returns {() => void} Cleanup function that stops animation and disconnects all observers/listeners.
 */
export function mountGravityField(canvas, options = {}) {
  if (
    !canvas ||
    typeof window === "undefined" ||
    typeof document === "undefined"
  ) {
    return () => {};
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return () => {};
  }

  const {
    host: customHost,
    starCount = GRAVITY_COUNT,
    enablePointer = true,
    enableShockwaves = true,
    intensity: rawIntensity = 1,
    quietZone: rawQuietZone,
    maxOffset: rawMaxOffset = 46,
    appearanceEvent = "ks-appearance-change",
  } = options;

  const intensity = Number.isFinite(rawIntensity)
    ? Math.max(0, rawIntensity)
    : 1;
  const maxOffset = Number.isFinite(rawMaxOffset)
    ? Math.max(0, rawMaxOffset)
    : 46;

  /** @type {Required<QuietZoneConfig>} */
  const quietZone =
    rawQuietZone === null || rawQuietZone === false
      ? { ...DEFAULT_QUIET_ZONE, strength: 0 }
      : {
          x: rawQuietZone?.x ?? DEFAULT_QUIET_ZONE.x,
          y: rawQuietZone?.y ?? DEFAULT_QUIET_ZONE.y,
          rx: rawQuietZone?.rx ?? DEFAULT_QUIET_ZONE.rx,
          ry: rawQuietZone?.ry ?? DEFAULT_QUIET_ZONE.ry,
          strength: rawQuietZone?.strength ?? DEFAULT_QUIET_ZONE.strength,
        };

  const host =
    customHost ??
    /** @type {HTMLElement | null} */ (canvas.closest(".hero")) ??
    canvas.parentElement ??
    canvas;

  let width = canvas.clientWidth || canvas.parentElement?.clientWidth || 1200;
  let height = canvas.clientHeight || canvas.parentElement?.clientHeight || 620;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let palette = readFieldPalette();

  const starSpecs = createStarSpecs(starCount);
  /** @type {StarState[]} */
  const stars = starSpecs.map((spec) => ({
    ...spec,
    x: spec.hx * width,
    y: spec.hy * height,
    ox: 0,
    oy: 0,
    vx: 0,
    vy: 0,
    heat: 0,
    zoneAlpha: computeZoneAlpha(spec.hx, spec.hy, quietZone),
  }));

  /** @type {Shockwave[]} */
  const shockwaves = [];
  let hovering = false;
  let pointerX = width * 0.66;
  let pointerY = height * 0.44;
  let attractorX = pointerX;
  let attractorY = pointerY;
  let rafId = 0;
  let lastTime = performance.now();
  let isIntersecting = true;
  let isDocumentVisible = document.visibilityState !== "hidden";
  let reduced = prefersReducedMotion();
  let disposed = false;

  /** @type {Array<() => void>} */
  const cleanups = [];

  /**
   * @param {number} nextWidth
   * @param {number} nextHeight
   */
  const resizeCanvas = (nextWidth, nextHeight) => {
    const w = Math.max(1, Math.round(nextWidth));
    const h = Math.max(1, Math.round(nextHeight));
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(w * nextDpr);
    const targetH = Math.round(h * nextDpr);
    if (
      w === width &&
      h === height &&
      nextDpr === dpr &&
      canvas.width === targetW &&
      canvas.height === targetH
    ) {
      return;
    }
    width = w;
    height = h;
    dpr = nextDpr;
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!hovering) {
      attractorX = width * 0.66;
      attractorY = height * 0.44;
    }
  };

  const resetToStatic = () => {
    shockwaves.length = 0;
    attractorX = width * 0.68;
    attractorY = height * 0.42;
    const wellRadius = Math.max(170, Math.min(265, width * 0.21));
    for (let i = 0; i < stars.length; i += 1) {
      const st = stars[i];
      st.ox = 0;
      st.oy = 0;
      st.vx = 0;
      st.vy = 0;
      st.x = st.hx * width;
      st.y = st.hy * height;
      st.zoneAlpha = computeZoneAlpha(st.hx, st.hy, quietZone);
      const dist = Math.hypot(attractorX - st.x, attractorY - st.y);
      st.heat = dist < wellRadius ? (1 - dist / wellRadius) * 0.42 : 0;
    }
  };

  /**
   * @param {number} t
   * @param {boolean} isStatic
   */
  const drawFrame = (t, isStatic) => {
    ctx.clearRect(0, 0, width, height);
    if (intensity <= 0) return;

    const wellGlowRadius = Math.max(150, Math.min(235, width * 0.18));
    const glowAlpha =
      (palette.isDark
        ? hovering
          ? 0.17
          : 0.11
        : hovering
          ? 0.11
          : 0.07) * intensity;

    const wellGrad = ctx.createRadialGradient(
      attractorX,
      attractorY,
      0,
      attractorX,
      attractorY,
      wellGlowRadius
    );
    wellGrad.addColorStop(0, rgba(palette.wellCore, glowAlpha));
    wellGrad.addColorStop(0.46, rgba(palette.wellOuter, glowAlpha * 0.42));
    wellGrad.addColorStop(1, rgba(palette.wellOuter, 0));
    ctx.fillStyle = wellGrad;
    ctx.beginPath();
    ctx.arc(attractorX, attractorY, wellGlowRadius, 0, Math.PI * 2);
    ctx.fill();

    // Constellation edges: subtle ambient graph + warmer heated threads near cursor
    const ambientDist = Math.max(94, Math.min(148, width * 0.112));
    const wellEdgeDist = Math.max(128, Math.min(192, width * 0.145));
    const ambientCounts = new Uint8Array(stars.length);
    let hotEdgesDrawn = 0;

    ctx.lineCap = "round";
    for (let i = 0; i < stars.length; i += 1) {
      const a = stars[i];
      for (let j = i + 1; j < stars.length; j += 1) {
        const b = stars[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > wellEdgeDist * wellEdgeDist) continue;

        const dist = Math.sqrt(distSq);
        const maxHeat = Math.max(a.heat, b.heat);
        const zoneFactor = Math.min(a.zoneAlpha, b.zoneAlpha);

        if (maxHeat > 0.1 && hotEdgesDrawn < 42) {
          const hotFade = 1 - dist / wellEdgeDist;
          const edgeColor = mixRgb(palette.lineSoft, palette.lineHot, maxHeat);
          const baseAlpha = palette.isDark ? 0.54 : 0.42;
          const alpha =
            hotFade *
            (0.18 + maxHeat * baseAlpha) *
            Math.min(1, zoneFactor + maxHeat * 0.28) *
            intensity;
          if (alpha > 0.015) {
            ctx.strokeStyle = rgba(edgeColor, alpha);
            ctx.lineWidth = 0.8 + maxHeat * 0.55;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
            hotEdgesDrawn += 1;
          }
        } else if (
          dist < ambientDist &&
          ambientCounts[i] < 3 &&
          ambientCounts[j] < 3
        ) {
          const ambientFade = 1 - dist / ambientDist;
          const alpha =
            ambientFade *
            (palette.isDark ? 0.23 : 0.17) *
            zoneFactor *
            intensity;
          if (alpha > 0.015) {
            ctx.strokeStyle = rgba(palette.lineSoft, alpha);
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
            ambientCounts[i] += 1;
            ambientCounts[j] += 1;
          }
        }
      }
    }

    // Click shockwaves drawn directly on canvas (zero DOM allocation)
    for (let s = 0; s < shockwaves.length; s += 1) {
      const sw = shockwaves[s];
      const progress = sw.radius / sw.maxRadius;
      const fade = Math.max(0, 1 - progress);
      const alpha = fade * fade * (palette.isDark ? 0.68 : 0.44) * intensity;
      if (alpha <= 0.01) continue;

      ctx.strokeStyle = rgba(palette.shockwave, alpha);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = rgba(palette.shockwave, alpha * 0.35);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crisp star nodes + soft radial halos
    for (let i = 0; i < stars.length; i += 1) {
      const st = stars[i];
      const heat = st.heat;
      const color =
        heat <= 0.45
          ? mixRgb(palette.starIdle, palette.starMid, heat / 0.45)
          : mixRgb(palette.starMid, palette.starHot, (heat - 0.45) / 0.55);

      const effectiveZone = Math.min(1, st.zoneAlpha + heat * 0.28);
      const twinkle = isStatic ? 1 : 0.9 + Math.sin(t * 1.9 + st.phase) * 0.12;
      const r = st.radius * (twinkle + heat * 0.44);

      const alpha =
        (palette.isDark
          ? 0.46 + st.brightness * 0.36 + heat * 0.24
          : 0.34 + st.brightness * 0.32 + heat * 0.32) *
        effectiveZone *
        intensity;

      // Soft outer glow halo for anchor and heated stars
      if (st.radius >= 1.9 || heat > 0.14) {
        const haloRadius = r * (3.2 + heat * 2.2);
        const haloAlpha =
          (palette.isDark ? 0.26 : 0.18) *
          (0.45 + heat * 0.9) *
          effectiveZone *
          intensity;
        const haloGrad = ctx.createRadialGradient(
          st.x,
          st.y,
          0,
          st.x,
          st.y,
          haloRadius
        );
        haloGrad.addColorStop(0, rgba(color, haloAlpha));
        haloGrad.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(st.x, st.y, haloRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = rgba(color, alpha);
      ctx.beginPath();
      ctx.arc(st.x, st.y, r, 0, Math.PI * 2);
      ctx.fill();

      if (heat > 0.45) {
        ctx.fillStyle = rgba(palette.starHot, Math.min(0.95, alpha * 1.15));
        ctx.beginPath();
        ctx.arc(st.x, st.y, Math.max(0.7, r * 0.42), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  /**
   * @param {number} now
   */
  const stepPhysics = (now) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const t = now * 0.001;

    const targetX = hovering
      ? pointerX
      : width * (0.58 + Math.sin(t * 0.42) * 0.24);
    const targetY = hovering
      ? pointerY
      : height * (0.45 + Math.cos(t * 0.67) * 0.18);

    const ease = 1 - Math.exp(-dt * (hovering ? 11 : 4));
    attractorX += (targetX - attractorX) * ease;
    attractorY += (targetY - attractorY) * ease;

    const wellRadius = Math.max(175, Math.min(270, width * 0.21));
    const damping = Math.exp(-dt * 7.5);

    for (let s = shockwaves.length - 1; s >= 0; s -= 1) {
      shockwaves[s].radius += dt * 420;
      if (shockwaves[s].radius >= shockwaves[s].maxRadius) {
        shockwaves.splice(s, 1);
      }
    }

    for (let i = 0; i < stars.length; i += 1) {
      const st = stars[i];
      const baseX =
        st.hx * width + Math.cos(t * st.driftSpeed + st.phase) * st.driftAmp;
      const baseY =
        st.hy * height +
        Math.sin(t * st.driftSpeed * 0.85 + st.phase) * st.driftAmp;

      const curX = baseX + st.ox;
      const curY = baseY + st.oy;

      // Spring restoring force back to drifting home
      let fx = -st.ox * 16;
      let fy = -st.oy * 16;

      const dx = attractorX - curX;
      const dy = attractorY - curY;
      const dist = Math.hypot(dx, dy) || 0.001;

      let heat = 0;
      if (dist < wellRadius) {
        heat = 1 - dist / wellRadius;
        const pull = heat * 220;
        const swirl = heat * 48;
        fx += (dx / dist) * pull - (dy / dist) * swirl;
        fy += (dy / dist) * pull + (dx / dist) * swirl;
      }

      for (let s = 0; s < shockwaves.length; s += 1) {
        const sw = shockwaves[s];
        const sx = curX - sw.x;
        const sy = curY - sw.y;
        const sDist = Math.hypot(sx, sy) || 0.001;
        const band = Math.abs(sDist - sw.radius);
        if (band < 34) {
          const kick = (1 - band / 34) * 520;
          fx += (sx / sDist) * kick;
          fy += (sy / sDist) * kick;
          heat = Math.max(heat, 0.85);
        }
      }

      st.vx = (st.vx + fx * dt) * damping;
      st.vy = (st.vy + fy * dt) * damping;
      st.ox += st.vx * dt;
      st.oy += st.vy * dt;

      // Keep displacement gently bounded around home
      const offsetMag = Math.hypot(st.ox, st.oy);
      if (offsetMag > maxOffset) {
        st.ox = maxOffset === 0 ? 0 : (st.ox / offsetMag) * maxOffset;
        st.oy = maxOffset === 0 ? 0 : (st.oy / offsetMag) * maxOffset;
      }

      st.x = baseX + st.ox;
      st.y = baseY + st.oy;
      st.heat = heat;
      st.zoneAlpha = computeZoneAlpha(st.x / width, st.y / height, quietZone);
    }

    drawFrame(t, false);
  };

  const stopLoop = () => {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  /** @param {number} now */
  const tick = (now) => {
    rafId = 0;
    if (disposed || reduced || !isIntersecting || !isDocumentVisible) {
      return;
    }
    stepPhysics(now);
    rafId = window.requestAnimationFrame(tick);
  };

  const syncPlayback = () => {
    if (disposed) {
      stopLoop();
      return;
    }
    if (reduced) {
      stopLoop();
      resetToStatic();
      drawFrame(0, true);
      return;
    }
    if (!isIntersecting || !isDocumentVisible) {
      stopLoop();
      return;
    }
    if (rafId === 0) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const refreshPalette = () => {
    palette = readFieldPalette();
    if (reduced || rafId === 0) {
      if (reduced) resetToStatic();
      drawFrame(performance.now() * 0.001, reduced);
    }
  };

  // Initial sizing + ResizeObserver (zero getBoundingClientRect in tick)
  resizeCanvas(width, height);

  if (typeof ResizeObserver !== "undefined") {
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      const nextW =
        entry?.contentRect.width ||
        canvas.clientWidth ||
        canvas.parentElement?.clientWidth ||
        1200;
      const nextH =
        entry?.contentRect.height ||
        canvas.clientHeight ||
        canvas.parentElement?.clientHeight ||
        620;
      resizeCanvas(nextW, nextH);
      if (reduced || rafId === 0) {
        if (reduced) resetToStatic();
        drawFrame(performance.now() * 0.001, reduced);
      }
    });
    resizeObserver.observe(canvas);
    cleanups.push(() => resizeObserver.disconnect());
  }

  // Pause cleanly when scrolled out of view
  if (typeof IntersectionObserver !== "undefined") {
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isIntersecting = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(canvas);
    cleanups.push(() => intersectionObserver.disconnect());
  }

  // Pause cleanly when tab is backgrounded
  const handleVisibilityChange = () => {
    isDocumentVisible = document.visibilityState !== "hidden";
    syncPlayback();
  };
  document.addEventListener("visibilitychange", handleVisibilityChange);
  cleanups.push(() =>
    document.removeEventListener("visibilitychange", handleVisibilityChange)
  );

  // Adapt live across light, dark, and all 21 palettes
  if (typeof MutationObserver !== "undefined") {
    const mutationObserver = new MutationObserver(() => {
      refreshPalette();
    });
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [
        "data-theme",
        "data-resolved-theme",
        "data-palette",
        "data-default-palette",
        "style",
        "class",
      ],
    });
    cleanups.push(() => mutationObserver.disconnect());
  }

  if (appearanceEvent) {
    window.addEventListener(appearanceEvent, refreshPalette);
    cleanups.push(() =>
      window.removeEventListener(appearanceEvent, refreshPalette)
    );
  }

  if (typeof window.matchMedia === "function") {
    const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
    if (typeof darkQuery.addEventListener === "function") {
      darkQuery.addEventListener("change", refreshPalette);
      cleanups.push(() =>
        darkQuery.removeEventListener("change", refreshPalette)
      );
    } else if (typeof darkQuery.addListener === "function") {
      darkQuery.addListener(refreshPalette);
      cleanups.push(() => darkQuery.removeListener(refreshPalette));
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    /** @param {MediaQueryListEvent} event */
    const handleMotionChange = (event) => {
      reduced = event.matches;
      syncPlayback();
    };
    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", handleMotionChange);
      cleanups.push(() =>
        motionQuery.removeEventListener("change", handleMotionChange)
      );
    } else if (typeof motionQuery.addListener === "function") {
      motionQuery.addListener(handleMotionChange);
      cleanups.push(() => motionQuery.removeListener(handleMotionChange));
    }
  }

  if (enablePointer) {
    /** @param {PointerEvent} event */
    const handlePointerMove = (event) => {
      if (reduced) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      hovering = true;
      pointerX = Math.max(
        0,
        Math.min(width, ((event.clientX - rect.left) / rect.width) * width)
      );
      pointerY = Math.max(
        0,
        Math.min(height, ((event.clientY - rect.top) / rect.height) * height)
      );
    };

    const handlePointerLeave = () => {
      hovering = false;
    };

    host.addEventListener("pointermove", handlePointerMove, { passive: true });
    host.addEventListener("pointerleave", handlePointerLeave);
    cleanups.push(() => {
      host.removeEventListener("pointermove", handlePointerMove);
      host.removeEventListener("pointerleave", handlePointerLeave);
    });
  }

  if (enableShockwaves) {
    /** @param {MouseEvent} event */
    const handleClick = (event) => {
      if (reduced) return;
      const target = event.target instanceof Element ? event.target : null;
      if (
        target?.closest(
          "a, button, input, select, textarea, label, [role='button'], [role='radio']"
        )
      ) {
        return;
      }
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      shockwaves.push({
        x: ((event.clientX - rect.left) / rect.width) * width,
        y: ((event.clientY - rect.top) / rect.height) * height,
        radius: 10,
        maxRadius: Math.max(240, Math.min(460, width * 0.34)),
      });
    };

    host.addEventListener("click", handleClick);
    cleanups.push(() => host.removeEventListener("click", handleClick));
  }

  // Render an immediate initial frame, then start loop only if eligible
  resetToStatic();
  drawFrame(0, reduced);
  syncPlayback();

  return () => {
    if (disposed) return;
    disposed = true;
    stopLoop();
    for (let i = cleanups.length - 1; i >= 0; i -= 1) {
      cleanups[i]();
    }
    cleanups.length = 0;
  };
}
