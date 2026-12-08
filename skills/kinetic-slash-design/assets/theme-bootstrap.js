/**
 * Kinetic / Slash Design System — Theme & Palette Bootstrap + Runtime Persistence
 *
 * Framework-agnostic ES module providing:
 * - All 21 curated palette definitions and metadata helpers
 * - Zero-FOUC inline `<script>` builder for SSR / static HTML `<head>`
 * - Theme (`light` | `dark` | `system`) and palette persistence with
 *   graceful in-memory fallback when `localStorage` is unavailable
 * - Live preview support for pickers and command palettes
 * - DOM, media-query, bfcache (`pageshow`), and cross-tab `storage` sync
 *
 * Color palette attribution:
 * The 20 textured gradient color schemes (01–20) are adapted from
 * Damir Sokolovsky (@heydamir), "20 textured gradients for your next project":
 * https://x.com/heydamir/status/2127852614994075657
 */

/**
 * @typedef {"midnight-cobalt" | "indigo-hour" | "cedar-smoke" | "moon-haze" | "kyoto-dusk" | "harbor-dawn" | "moss-light" | "yuzu-grove" | "aurora-field" | "sage-horizon" | "kelp-forest" | "low-tide" | "fuji-morning" | "snow-country" | "lantern-dusk" | "tottori-dunes" | "autumn-ridge" | "persimmon-haze" | "plum-ember" | "shrine-gate" | "red-horizon"} PaletteId
 */

/**
 * @typedef {"light" | "dark" | "system"} ThemePreference
 */

/**
 * @typedef {"light" | "dark"} ResolvedTheme
 */

/**
 * @typedef {Object} PaletteDefinition
 * @property {PaletteId} id
 * @property {string} num
 * @property {string} name
 * @property {string} pattern - Visual surface pattern/effect label
 * @property {string} detail - Pattern cadence/metric specification
 * @property {string} effect - Alias of `pattern`
 * @property {string} spec - Alias of `detail`
 * @property {readonly [string, string, string, string, string]} stops
 * @property {string} lightAccent
 * @property {string} darkAccent
 */

/**
 * @typedef {Object} EffectivePaletteState
 * @property {PaletteId} palette
 * @property {PaletteId} defaultPalette
 * @property {boolean} isOverride
 * @property {boolean} previewing
 */

/**
 * @typedef {Object} InlineBootstrapOptions
 * @property {string} [storagePrefix="ks"]
 * @property {PaletteId} [defaultPalette="cedar-smoke"]
 * @property {readonly string[]} [allowedPalettes]
 */

/**
 * @typedef {Object} AppearancePersistenceOptions
 * @property {string} [storagePrefix="ks"]
 * @property {boolean} [watchDom=true]
 */

/** @type {PaletteId} */
export const DEFAULT_SITE_PALETTE = "cedar-smoke";

export const APPEARANCE_CHANGE_EVENT = "ks-appearance-change";

const RAW_PALETTES = [
  {
    id: "midnight-cobalt",
    num: "00",
    name: "Midnight Cobalt",
    pattern: "smooth aurora",
    detail: "classic",
    stops: ["#0B0C10", "#131620", "#1E3AFF", "#60A5FA", "#FAFAFC"],
    darkAccent: "#6D8CFF",
    lightAccent: "#1E3AFF",
  },
  {
    id: "indigo-hour",
    num: "01",
    name: "Indigo hour",
    pattern: "hatching",
    detail: "period 11 px",
    stops: ["#23284F", "#403D6E", "#826897", "#DBA29E", "#F4C99E"],
    darkAccent: "#F4C99E",
    lightAccent: "#403D6E",
  },
  {
    id: "cedar-smoke",
    num: "02",
    name: "Cedar smoke",
    pattern: "flow lines",
    detail: "spacing 12 px",
    stops: ["#1E1A17", "#3A312A", "#685B50", "#A09487", "#CFC6BA"],
    darkAccent: "#CFC6BA",
    lightAccent: "#685B50",
  },
  {
    id: "moon-haze",
    num: "03",
    name: "Moon haze",
    pattern: "film grain",
    detail: "5% lightness",
    stops: ["#3A404E", "#A19D98", "#E2D8C7", "#747883", "#232836"],
    darkAccent: "#E2D8C7",
    lightAccent: "#3A404E",
  },
  {
    id: "kyoto-dusk",
    num: "04",
    name: "Kyoto dusk",
    pattern: "digits",
    detail: "cell 16 px",
    stops: ["#0A1633", "#1E3D6E", "#8294A8", "#EBAE7E", "#E66C27"],
    darkAccent: "#F09B5E",
    lightAccent: "#C45314",
  },
  {
    id: "harbor-dawn",
    num: "05",
    name: "Harbor dawn",
    pattern: "ring halftone",
    detail: "cell 13 px",
    stops: ["#0F1A30", "#263953", "#62687C", "#B28887", "#D9AB9E"],
    darkAccent: "#DFB2A5",
    lightAccent: "#8E5859",
  },
  {
    id: "moss-light",
    num: "06",
    name: "Moss light",
    pattern: "engraving",
    detail: "3 layers at 9 px",
    stops: ["#DFE3D3", "#A6B79C", "#5D765D", "#223225", "#090D0A"],
    darkAccent: "#A6B79C",
    lightAccent: "#3E5840",
  },
  {
    id: "yuzu-grove",
    num: "07",
    name: "Yuzu grove",
    pattern: "triangle dots",
    detail: "cell 18 px",
    stops: ["#F3EFD2", "#E9DEA1", "#CFC770", "#99A454", "#5B6E3B"],
    darkAccent: "#E9DEA1",
    lightAccent: "#4E6131",
  },
  {
    id: "aurora-field",
    num: "08",
    name: "Aurora field",
    pattern: "LED matrix",
    detail: "pitch 13 px",
    stops: ["#8AAEDB", "#9BC79F", "#487F48", "#0F271A", "#050807"],
    darkAccent: "#9BC79F",
    lightAccent: "#2F6636",
  },
  {
    id: "sage-horizon",
    num: "09",
    name: "Sage horizon",
    pattern: "hex dots",
    detail: "pitch 13 px",
    stops: ["#0E1A31", "#2B4872", "#7C9FC4", "#9DBB87", "#6F9658"],
    darkAccent: "#9DBB87",
    lightAccent: "#2B4872",
  },
  {
    id: "kelp-forest",
    num: "10",
    name: "Kelp forest",
    pattern: "fluted glass",
    detail: "rib 14 px",
    stops: ["#08130F", "#15332F", "#51664D", "#A5A36E", "#E3D7A4"],
    darkAccent: "#E3D7A4",
    lightAccent: "#1C4942",
  },
  {
    id: "low-tide",
    num: "11",
    name: "Low tide",
    pattern: "wave lines",
    detail: "pitch 14 px",
    stops: ["#C8D5C7", "#86B1AC", "#3E767E", "#173C4A", "#0A1A24"],
    darkAccent: "#86B1AC",
    lightAccent: "#285F68",
  },
  {
    id: "fuji-morning",
    num: "12",
    name: "Fuji morning",
    pattern: "contour bands",
    detail: "5.5% lightness",
    stops: ["#F4EAE2", "#ECC8B8", "#C0B7BE", "#7989A7", "#3E5079"],
    darkAccent: "#ECC8B8",
    lightAccent: "#3E5079",
  },
  {
    id: "snow-country",
    num: "13",
    name: "Snow country",
    pattern: "ascii",
    detail: "ramp .:-=+*#%@",
    stops: ["#D6DADF", "#C7CDD4", "#9BA2AC", "#59606B", "#252A32"],
    darkAccent: "#D6DADF",
    lightAccent: "#39404A",
  },
  {
    id: "lantern-dusk",
    num: "14",
    name: "Lantern dusk",
    pattern: "braille",
    detail: "dot pitch 7 px",
    stops: ["#28344F", "#65637A", "#C1AC9A", "#BDA6A3", "#8E939E"],
    darkAccent: "#D4BEAB",
    lightAccent: "#494761",
  },
  {
    id: "tottori-dunes",
    num: "15",
    name: "Tottori dunes",
    pattern: "mezzotint",
    detail: "grain 4 px",
    stops: ["#1A2B4A", "#476285", "#B2B4AF", "#CCA371", "#A9733F"],
    darkAccent: "#D9B17E",
    lightAccent: "#8F5D2B",
  },
  {
    id: "autumn-ridge",
    num: "16",
    name: "Autumn ridge",
    pattern: "diamond dots",
    detail: "cell 13 px",
    stops: ["#24160F", "#5D2E1C", "#A45631", "#D38D5C", "#EAC08C"],
    darkAccent: "#EAC08C",
    lightAccent: "#984B27",
  },
  {
    id: "persimmon-haze",
    num: "17",
    name: "Persimmon haze",
    pattern: "Bayer dither",
    detail: "8×8 at 5 px",
    stops: ["#C4CCD3", "#D3BEB8", "#E0A68F", "#E28058", "#D45530"],
    darkAccent: "#ED936D",
    lightAccent: "#BA4422",
  },
  {
    id: "plum-ember",
    num: "18",
    name: "Plum ember",
    pattern: "pixel dither",
    detail: "cell 10 px",
    stops: ["#2A0E16", "#8F302B", "#BB866C", "#8CBBC4", "#D8D3DC"],
    darkAccent: "#8CBBC4",
    lightAccent: "#8F302B",
  },
  {
    id: "shrine-gate",
    num: "19",
    name: "Shrine gate",
    pattern: "CRT scanlines",
    detail: "triad 18 px",
    stops: ["#10121E", "#2D1827", "#7C2D32", "#C57B71", "#E2D3CE"],
    darkAccent: "#D99288",
    lightAccent: "#7C2D32",
  },
  {
    id: "red-horizon",
    num: "20",
    name: "Red horizon",
    pattern: "halftone",
    detail: "14 px at 45°",
    stops: ["#0C0B0C", "#7A2621", "#D7585E", "#EEB0BD", "#C2C6CD"],
    darkAccent: "#EC7A80",
    lightAccent: "#B03239",
  },
];

/** @type {readonly PaletteDefinition[]} */
export const PALETTES = Object.freeze(
  RAW_PALETTES.map((p) =>
    Object.freeze({
      id: /** @type {PaletteId} */ (p.id),
      num: p.num,
      name: p.name,
      pattern: p.pattern,
      detail: p.detail,
      effect: p.pattern,
      spec: p.detail,
      stops: Object.freeze(
        /** @type {[string, string, string, string, string]} */ ([...p.stops])
      ),
      lightAccent: p.lightAccent,
      darkAccent: p.darkAccent,
    })
  )
);

/** @type {readonly PaletteId[]} */
export const PALETTE_IDS = Object.freeze(PALETTES.map((p) => p.id));

/** @type {ReadonlySet<string>} */
const PALETTE_SET = new Set(PALETTE_IDS);

/** @type {ReadonlyMap<PaletteId, PaletteDefinition>} */
const PALETTE_MAP = new Map(PALETTES.map((p) => [p.id, p]));

/** @type {Map<string, ThemePreference | null>} */
const memoryThemeByKey = new Map();

/** @type {Map<string, PaletteId | null>} */
const memoryPaletteByKey = new Map();

/** @type {PaletteId | null} */
let previewPalette = null;

/**
 * Returns true if `value` is one of the 21 valid palette IDs.
 * @param {unknown} value
 * @returns {value is PaletteId}
 */
export function isPaletteId(value) {
  return typeof value === "string" && PALETTE_SET.has(value);
}

/**
 * Normalizes an arbitrary value to a valid palette ID, falling back safely.
 * @param {unknown} value
 * @param {PaletteId} [fallback=DEFAULT_SITE_PALETTE]
 * @returns {PaletteId}
 */
export function normalizePaletteId(value, fallback = DEFAULT_SITE_PALETTE) {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (PALETTE_SET.has(trimmed)) {
      return /** @type {PaletteId} */ (trimmed);
    }
  }
  return fallback;
}

/**
 * Looks up metadata for a palette ID, falling back to `DEFAULT_SITE_PALETTE`.
 * @param {string | null | undefined} id
 * @returns {PaletteDefinition}
 */
export function getPaletteMeta(id) {
  if (typeof id === "string") {
    const found = PALETTE_MAP.get(/** @type {PaletteId} */ (id.trim()));
    if (found) return found;
  }
  return (
    PALETTE_MAP.get(DEFAULT_SITE_PALETTE) ??
    /** @type {PaletteDefinition} */ (PALETTES[0])
  );
}

/**
 * Builds the 5-stop diagonal orb/swatch CSS linear gradient for a palette.
 * Accepts either a `PaletteDefinition` object or a palette ID string.
 * @param {PaletteDefinition | PaletteId} palette
 * @returns {string}
 */
export function paletteOrbGradient(palette) {
  const meta = typeof palette === "string" ? getPaletteMeta(palette) : palette;
  const [s0, s1, s2, s3, s4] = meta.stops;
  return `linear-gradient(135deg, ${s0} 0%, ${s1} 28%, ${s2} 54%, ${s3} 78%, ${s4} 100%)`;
}

/**
 * @param {string} [storagePrefix="ks"]
 * @returns {{ themeKey: string, paletteKey: string }}
 */
function getStorageKeys(storagePrefix = "ks") {
  const prefix =
    typeof storagePrefix === "string" && storagePrefix.trim()
      ? storagePrefix.trim()
      : "ks";
  return {
    themeKey: `${prefix}-theme`,
    paletteKey: `${prefix}-palette`,
  };
}

/**
 * Safely JSON-serializes a value for embedding inside an HTML `<script>` tag.
 * @param {unknown} value
 * @returns {string}
 */
function safeInlineJson(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Builds the minified zero-FOUC inline `<script>` body to place in `<head>`
 * before stylesheets. Sets `data-theme`, `style.colorScheme`,
 * `data-resolved-theme`, and `data-palette` on `<html>`, and self-heals
 * invalid stored palette overrides.
 *
 * @param {InlineBootstrapOptions} [options]
 * @returns {string}
 */
export function buildInlineThemeBootstrapScript({
  storagePrefix = "ks",
  defaultPalette = DEFAULT_SITE_PALETTE,
  allowedPalettes = PALETTE_IDS,
} = {}) {
  const { themeKey, paletteKey } = getStorageKeys(storagePrefix);
  const rawAllowed = Array.isArray(allowedPalettes)
    ? allowedPalettes.filter((id) => typeof id === "string" && id.trim() !== "")
    : [];
  const validList = rawAllowed.length > 0 ? rawAllowed : [...PALETTE_IDS];
  const resolvedDefault = validList.includes(defaultPalette)
    ? defaultPalette
    : validList.includes(DEFAULT_SITE_PALETTE)
      ? DEFAULT_SITE_PALETTE
      : validList[0];

  return (
    `(function(){var d=document.documentElement;` +
    `var valid=${safeInlineJson(validList)};` +
    `var def=d.dataset.defaultPalette;` +
    `if(valid.indexOf(def)===-1)def=${safeInlineJson(resolvedDefault)};` +
    `var v="system";` +
    `try{var t=localStorage.getItem(${safeInlineJson(themeKey)});` +
    `v=(t==="light"||t==="dark"||t==="system")?t:"system";}` +
    `catch(e){v="system";}` +
    `d.dataset.theme=v;` +
    `d.style.colorScheme=(v==="light"||v==="dark")?v:"";` +
    `var resolved=(v==="dark"||v==="light")?v:(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");` +
    `d.setAttribute("data-resolved-theme",resolved);` +
    `try{var sp=localStorage.getItem(${safeInlineJson(paletteKey)});` +
    `if(sp&&valid.indexOf(sp)!==-1){d.dataset.palette=sp;}` +
    `else{if(sp!==null){try{localStorage.removeItem(${safeInlineJson(paletteKey)});}catch(e2){}}d.dataset.palette=def;}}` +
    `catch(e){d.dataset.palette=def;}})();`
  );
}

/**
 * Normalizes an arbitrary theme string into `"light" | "dark" | "system"`.
 * @param {string | null | undefined} pref
 * @returns {ThemePreference}
 */
export function normalizeTheme(pref) {
  if (pref === "light" || pref === "dark" || pref === "system") {
    return pref;
  }
  return "system";
}

/**
 * Resolves a theme preference (`"light" | "dark" | "system"`) into a concrete
 * `"light"` or `"dark"` mode using `prefers-color-scheme` when set to `"system"`.
 * @param {string | null | undefined} pref
 * @returns {ResolvedTheme}
 */
export function resolveTheme(pref) {
  const normalized = normalizeTheme(pref);
  if (normalized === "dark" || normalized === "light") {
    return normalized;
  }
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

/**
 * Reads the persisted theme preference from `localStorage` (with graceful
 * in-memory fallback when storage is blocked or unavailable).
 * @param {string} [storagePrefix="ks"]
 * @returns {ThemePreference}
 */
export function readStoredTheme(storagePrefix = "ks") {
  const { themeKey } = getStorageKeys(storagePrefix);
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(themeKey);
      if (raw !== null) {
        const normalized = normalizeTheme(raw);
        memoryThemeByKey.set(themeKey, normalized);
        return normalized;
      }
    } catch {
      /* ignore storage restrictions */
    }
  }
  return memoryThemeByKey.get(themeKey) ?? "system";
}

/**
 * Syncs `data-theme`, `data-resolved-theme`, and `style.colorScheme` on `<html>`.
 * Only mutates attributes/styles when values differ to avoid redundant observer triggers.
 * @param {ThemePreference} pref
 */
function syncThemeToDocument(pref) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const normalized = normalizeTheme(pref);
  if (root.dataset.theme !== normalized) {
    root.dataset.theme = normalized;
  }
  const resolved = resolveTheme(normalized);
  if (root.dataset.resolvedTheme !== resolved) {
    root.dataset.resolvedTheme = resolved;
  }
  const expectedScheme =
    normalized === "light" || normalized === "dark" ? normalized : "";
  if (root.style.colorScheme !== expectedScheme) {
    root.style.colorScheme = expectedScheme;
  }
}

/**
 * Reads the page-declared default palette from `<html data-default-palette>`.
 * @returns {PaletteId}
 */
export function readDefaultPaletteFromDocument() {
  if (typeof document === "undefined") {
    return DEFAULT_SITE_PALETTE;
  }
  return normalizePaletteId(
    document.documentElement.dataset.defaultPalette,
    DEFAULT_SITE_PALETTE
  );
}

/**
 * Syncs `data-palette` on `<html>` when it differs from the target palette.
 * @param {PaletteId} paletteId
 */
function syncPaletteToDocument(paletteId) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const normalized = normalizePaletteId(
    paletteId,
    readDefaultPaletteFromDocument()
  );
  if (root.dataset.palette !== normalized) {
    root.dataset.palette = normalized;
  }
}

/**
 * Dispatches `ks-appearance-change` on `window`.
 * @param {string} [storagePrefix="ks"]
 */
function dispatchAppearanceChange(storagePrefix = "ks") {
  if (typeof window === "undefined") return;
  try {
    const theme = readStoredTheme(storagePrefix);
    const paletteState = resolveEffectivePalette(storagePrefix);
    window.dispatchEvent(
      new CustomEvent(APPEARANCE_CHANGE_EVENT, {
        detail: {
          theme,
          resolvedTheme: resolveTheme(theme),
          ...paletteState,
        },
      })
    );
  } catch {
    /* ignore environments without CustomEvent */
  }
}

/**
 * Persists a theme preference (`"light" | "dark" | "system"`), applies it to
 * `<html>`, and broadcasts `ks-appearance-change`.
 * @param {ThemePreference} pref
 * @param {string} [storagePrefix="ks"]
 * @returns {ThemePreference}
 */
export function applyTheme(pref, storagePrefix = "ks") {
  const { themeKey } = getStorageKeys(storagePrefix);
  const normalized = normalizeTheme(pref);
  memoryThemeByKey.set(themeKey, normalized);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(themeKey, normalized);
    } catch {
      /* ignore storage restrictions */
    }
  }
  syncThemeToDocument(normalized);
  dispatchAppearanceChange(storagePrefix);
  return normalized;
}

/**
 * Reads a stored visitor palette override from `localStorage` (with in-memory
 * fallback). Automatically removes invalid stored values.
 * @param {string} [storagePrefix="ks"]
 * @returns {PaletteId | null}
 */
export function readStoredPaletteOverride(storagePrefix = "ks") {
  const { paletteKey } = getStorageKeys(storagePrefix);
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(paletteKey);
      if (raw === null) {
        memoryPaletteByKey.set(paletteKey, null);
        return null;
      }
      if (isPaletteId(raw)) {
        memoryPaletteByKey.set(paletteKey, raw);
        return raw;
      }
      memoryPaletteByKey.set(paletteKey, null);
      try {
        window.localStorage.removeItem(paletteKey);
      } catch {
        /* ignore storage restrictions */
      }
      return null;
    } catch {
      /* ignore storage restrictions */
    }
  }
  return memoryPaletteByKey.get(paletteKey) ?? null;
}

/**
 * Resolves the currently active palette with precedence:
 * live preview > stored visitor override > `<html data-default-palette>` > `DEFAULT_SITE_PALETTE`.
 * @param {string} [storagePrefix="ks"]
 * @returns {EffectivePaletteState}
 */
export function resolveEffectivePalette(storagePrefix = "ks") {
  const defaultPalette = readDefaultPaletteFromDocument();
  const override = readStoredPaletteOverride(storagePrefix);
  if (previewPalette !== null) {
    return {
      palette: previewPalette,
      defaultPalette,
      isOverride: false,
      previewing: true,
    };
  }
  if (override !== null) {
    return {
      palette: override,
      defaultPalette,
      isOverride: true,
      previewing: false,
    };
  }
  return {
    palette: defaultPalette,
    defaultPalette,
    isOverride: false,
    previewing: false,
  };
}

/**
 * Commits a visitor palette override to storage, clears any active hover
 * preview, updates `<html>`, and broadcasts `ks-appearance-change`.
 * Passing `null` or `undefined` resets to the document default palette.
 * @param {PaletteId | null | undefined} paletteId
 * @param {string} [storagePrefix="ks"]
 * @returns {PaletteId}
 */
export function applyPalette(paletteId, storagePrefix = "ks") {
  if (paletteId === null || paletteId === undefined) {
    return resetPaletteToDefault(storagePrefix);
  }
  const trimmed = typeof paletteId === "string" ? paletteId.trim() : "";
  if (!isPaletteId(trimmed)) {
    return resolveEffectivePalette(storagePrefix).palette;
  }

  const { paletteKey } = getStorageKeys(storagePrefix);
  previewPalette = null;
  memoryPaletteByKey.set(paletteKey, trimmed);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(paletteKey, trimmed);
    } catch {
      /* ignore storage restrictions */
    }
  }

  const effective = resolveEffectivePalette(storagePrefix).palette;
  syncPaletteToDocument(effective);
  dispatchAppearanceChange(storagePrefix);
  return effective;
}

/**
 * Clears any visitor palette override and live preview, reverting `<html>`
 * back to `<html data-default-palette>` (or `DEFAULT_SITE_PALETTE`).
 * @param {string} [storagePrefix="ks"]
 * @returns {PaletteId}
 */
export function resetPaletteToDefault(storagePrefix = "ks") {
  const { paletteKey } = getStorageKeys(storagePrefix);
  previewPalette = null;
  memoryPaletteByKey.set(paletteKey, null);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(paletteKey);
    } catch {
      /* ignore storage restrictions */
    }
  }

  const effective = resolveEffectivePalette(storagePrefix).palette;
  syncPaletteToDocument(effective);
  dispatchAppearanceChange(storagePrefix);
  return effective;
}

/**
 * Temporarily previews a palette on `<html>` without mutating `localStorage`
 * (ideal for hover or keyboard focus inside palette pickers and command palettes).
 * Pass `null` to end the preview and restore the committed palette.
 * @param {PaletteId | null | undefined} paletteId
 * @param {string} [storagePrefix="ks"]
 * @returns {PaletteId}
 */
export function setPreviewPalette(paletteId, storagePrefix = "ks") {
  const trimmed = typeof paletteId === "string" ? paletteId.trim() : "";
  previewPalette = isPaletteId(trimmed) ? trimmed : null;
  const effective = resolveEffectivePalette(storagePrefix).palette;
  syncPaletteToDocument(effective);
  dispatchAppearanceChange(storagePrefix);
  return effective;
}

/**
 * Keeps `data-theme`, `data-resolved-theme`, `data-palette`, and
 * `style.colorScheme` on `<html>` synchronized across SPA/SSR HTML diffing,
 * OS color-scheme switches, cross-tab `storage` updates, and bfcache
 * (`pageshow`) restorations.
 *
 * @param {AppearancePersistenceOptions} [options]
 * @returns {() => void} Cleanup function that detaches all observers and listeners.
 */
export function installAppearancePersistence({
  storagePrefix = "ks",
  watchDom = true,
} = {}) {
  if (typeof document === "undefined") {
    return () => {};
  }

  const { themeKey, paletteKey } = getStorageKeys(storagePrefix);
  let disposed = false;
  /** @type {Array<() => void>} */
  const cleanups = [];

  const sync = () => {
    syncThemeToDocument(readStoredTheme(storagePrefix));
    syncPaletteToDocument(resolveEffectivePalette(storagePrefix).palette);
  };

  sync();

  if (watchDom && typeof MutationObserver !== "undefined") {
    const observer = new MutationObserver((mutations) => {
      sync();
      if (
        mutations.some((m) => m.attributeName === "data-default-palette")
      ) {
        dispatchAppearanceChange(storagePrefix);
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [
        "data-theme",
        "data-resolved-theme",
        "data-palette",
        "data-default-palette",
        "style",
      ],
    });
    cleanups.push(() => observer.disconnect());
  }

  if (typeof window !== "undefined") {
    if (typeof window.matchMedia === "function") {
      const darkMq = window.matchMedia("(prefers-color-scheme: dark)");
      const handleSystemChange = () => {
        sync();
        dispatchAppearanceChange(storagePrefix);
      };
      if (typeof darkMq.addEventListener === "function") {
        darkMq.addEventListener("change", handleSystemChange);
        cleanups.push(() =>
          darkMq.removeEventListener("change", handleSystemChange)
        );
      } else if (typeof darkMq.addListener === "function") {
        darkMq.addListener(handleSystemChange);
        cleanups.push(() => darkMq.removeListener(handleSystemChange));
      }
    }

    const handlePageShow = () => {
      sync();
      dispatchAppearanceChange(storagePrefix);
    };
    window.addEventListener("pageshow", handlePageShow);
    cleanups.push(() => window.removeEventListener("pageshow", handlePageShow));

    /** @param {StorageEvent} event */
    const handleStorage = (event) => {
      if (
        event.key !== null &&
        event.key !== themeKey &&
        event.key !== paletteKey
      ) {
        return;
      }
      if (event.key === null || event.key === themeKey) {
        memoryThemeByKey.set(
          themeKey,
          event.key === themeKey && event.newValue !== null
            ? normalizeTheme(event.newValue)
            : null
        );
      }
      if (event.key === null || event.key === paletteKey) {
        memoryPaletteByKey.set(
          paletteKey,
          event.key === paletteKey && isPaletteId(event.newValue)
            ? event.newValue
            : null
        );
      }
      sync();
      dispatchAppearanceChange(storagePrefix);
    };
    window.addEventListener("storage", handleStorage);
    cleanups.push(() => window.removeEventListener("storage", handleStorage));
  }

  return () => {
    if (disposed) return;
    disposed = true;
    for (let i = cleanups.length - 1; i >= 0; i -= 1) {
      cleanups[i]();
    }
    cleanups.length = 0;
  };
}
