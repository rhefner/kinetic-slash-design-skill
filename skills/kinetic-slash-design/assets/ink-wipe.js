/**
 * Kinetic Slash Design System — Kinetic Pointer, Ink-Wipe & Accordion Runtime
 *
 * Framework-agnostic ES module providing delegated micro-interactions:
 * - Directional entry-edge ink-wipe curtains (`[data-wipe]` -> `"top" | "bottom"`)
 * - Fine-pointer radial spotlight tracking (`.lab-stage` -> `--lab-x`, `--lab-y`)
 * - Fine-pointer magnetic navigation pull (`.nav-link` -> `--mag-x`, `--mag-y`)
 * - Accessible accordion & expand/collapse-all delegation with `inert` panels
 *   and optional polite screen-reader status announcements
 */

/**
 * @typedef {Object} MagneticStrength
 * @property {number} [x=6] - Horizontal pull amplitude in pixels
 * @property {number} [y=4] - Vertical pull amplitude in pixels
 */

/**
 * @typedef {Object} KineticInteractionOptions
 * @property {Document | HTMLElement | ShadowRoot} [root] - Event delegation root (defaults to `document`)
 * @property {boolean} [directionalWipe=true] - Compute `"top" | "bottom"` entry edge on `[data-wipe]`
 * @property {boolean} [magneticNav=true] - Apply subtle magnetic pull on fine pointers
 * @property {boolean} [spotlight=true] - Track pointer coordinates (`--lab-x`, `--lab-y`) inside spotlight surfaces
 * @property {boolean} [accordion=true] - Handle accordion trigger and expand/collapse-all clicks
 * @property {string} [wipeSelector="[data-wipe]"] - Selector for directional ink-wipe elements
 * @property {string} [wipeSkipSelector] - Ancestor selector where entry-edge recalculation is skipped (defaults to `${accordionItemSelector}.${accordionOpenClass}`)
 * @property {string} [magneticSelector=".nav-link"] - Selector for magnetic pull targets
 * @property {string} [spotlightSelector=".lab-stage"] - Selector for radial spotlight containers
 * @property {MagneticStrength} [magneticStrength] - Horizontal/vertical magnetic pull amplitudes in pixels
 * @property {string} [accordionItemSelector=".role-item"] - Selector for accordion item wrappers
 * @property {string} [accordionTriggerSelector="[data-role-trigger]"] - Selector for accordion toggle buttons
 * @property {string} [accordionPanelSelector=".role-panel"] - Selector for collapsible panels
 * @property {string} [accordionToggleAllSelector="[data-toggle-all-roles]"] - Selector for expand/collapse-all control
 * @property {string} [accordionOpenClass="is-open"] - Class toggled on open items and panels
 * @property {string} [expandAllLabel="Expand all roles"] - Label when one or more items are closed
 * @property {string} [collapseAllLabel="Collapse roles"] - Label when all items are open
 * @property {string} [expandedStatus="All roles expanded."] - Screen-reader announcement on expand-all
 * @property {string} [collapsedStatus="All roles collapsed."] - Screen-reader announcement on collapse-all
 * @property {(message: string) => void} [onStatus] - Optional callback for screen-reader status announcements
 */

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
 * @returns {boolean}
 */
function hasFinePointer() {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/**
 * Default polite live-region announcer targeting `#a11y-announcer` if present.
 * @param {string} message
 */
function defaultAnnounceStatus(message) {
  if (typeof document === "undefined" || !message) return;
  const announcer = document.getElementById("a11y-announcer");
  if (!announcer) return;
  announcer.textContent = "";
  if (
    typeof window !== "undefined" &&
    typeof window.requestAnimationFrame === "function"
  ) {
    window.requestAnimationFrame(() => {
      announcer.textContent = message;
    });
  } else {
    announcer.textContent = message;
  }
}

/**
 * Ensures a matched element belongs inside a scoped element/shadow root.
 * @param {Document | HTMLElement | ShadowRoot} root
 * @param {Element} node
 * @returns {boolean}
 */
function isWithinRoot(root, node) {
  if (typeof Document !== "undefined" && root instanceof Document) {
    return true;
  }
  return typeof root.contains === "function" ? root.contains(node) : true;
}

/**
 * Synchronizes accordion panel `inert` state, open classes, and the
 * expand/collapse-all button text + `aria-pressed` attribute.
 *
 * @param {Document | HTMLElement | ShadowRoot} root
 * @param {{
 *   itemSelector: string,
 *   panelSelector: string,
 *   toggleAllSelector: string,
 *   openClass: string,
 *   expandAllLabel: string,
 *   collapseAllLabel: string
 * }} cfg
 */
function syncAccordionState(root, cfg) {
  const items = Array.from(root.querySelectorAll(cfg.itemSelector));
  const toggleBtn = root.querySelector(cfg.toggleAllSelector);

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const isOpen = item.classList.contains(cfg.openClass);
    const panel = /** @type {HTMLElement | null} */ (
      item.querySelector(cfg.panelSelector)
    );
    if (panel) {
      panel.classList.toggle(cfg.openClass, isOpen);
      panel.inert = !isOpen;
    }
  }

  if (!toggleBtn || items.length === 0) return;

  const allOpen = items.every((item) => item.classList.contains(cfg.openClass));
  toggleBtn.textContent = allOpen ? cfg.collapseAllLabel : cfg.expandAllLabel;
  toggleBtn.setAttribute("aria-pressed", String(allOpen));
}

/**
 * Toggles a single accordion item's open class, `aria-expanded`, and panel `inert`.
 *
 * @param {Element} item
 * @param {boolean} open
 * @param {{
 *   triggerSelector: string,
 *   panelSelector: string,
 *   openClass: string
 * }} cfg
 */
function setAccordionItemOpen(item, open, cfg) {
  item.classList.toggle(cfg.openClass, open);
  const trigger = item.querySelector(cfg.triggerSelector);
  trigger?.setAttribute("aria-expanded", String(open));
  const panel = /** @type {HTMLElement | null} */ (
    item.querySelector(cfg.panelSelector)
  );
  if (panel) {
    panel.classList.toggle(cfg.openClass, open);
    panel.inert = !open;
  }
}

/**
 * Mounts delegated kinetic pointer, directional ink-wipe, spotlight, magnetic
 * nav, and accessible accordion behaviors onto `root` (defaults to `document`).
 *
 * @param {KineticInteractionOptions} [options]
 * @returns {() => void} Cleanup function that removes every attached listener.
 */
export function mountKineticInteractions(options = {}) {
  const root =
    options.root ?? (typeof document !== "undefined" ? document : null);
  if (!root) {
    return () => {};
  }

  const {
    directionalWipe = true,
    magneticNav = true,
    spotlight = true,
    accordion = true,
    wipeSelector = "[data-wipe]",
    magneticSelector = ".nav-link",
    spotlightSelector = ".lab-stage",
    magneticStrength = { x: 6, y: 4 },
    accordionItemSelector = ".role-item",
    accordionTriggerSelector = "[data-role-trigger]",
    accordionPanelSelector = ".role-panel",
    accordionToggleAllSelector = "[data-toggle-all-roles]",
    accordionOpenClass = "is-open",
    expandAllLabel = "Expand all roles",
    collapseAllLabel = "Collapse roles",
    expandedStatus = "All roles expanded.",
    collapsedStatus = "All roles collapsed.",
    onStatus,
  } = options;

  const wipeSkipSelector =
    options.wipeSkipSelector !== undefined
      ? options.wipeSkipSelector
      : `${accordionItemSelector}.${accordionOpenClass}`;

  const magStrengthX = Number.isFinite(magneticStrength?.x)
    ? /** @type {number} */ (magneticStrength.x)
    : 6;
  const magStrengthY = Number.isFinite(magneticStrength?.y)
    ? /** @type {number} */ (magneticStrength.y)
    : 4;

  const announce =
    typeof onStatus === "function" ? onStatus : defaultAnnounceStatus;

  const accordionCfg = {
    itemSelector: accordionItemSelector,
    triggerSelector: accordionTriggerSelector,
    panelSelector: accordionPanelSelector,
    toggleAllSelector: accordionToggleAllSelector,
    openClass: accordionOpenClass,
    expandAllLabel,
    collapseAllLabel,
  };

  let reduced = prefersReducedMotion();
  let finePointer = hasFinePointer();
  let disposed = false;

  /** @type {Array<() => void>} */
  const cleanups = [];

  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    /** @param {MediaQueryListEvent} event */
    const handleMotionChange = (event) => {
      reduced = event.matches;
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

    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    /** @param {MediaQueryListEvent} event */
    const handlePointerMediaChange = (event) => {
      finePointer = event.matches;
    };
    if (typeof pointerQuery.addEventListener === "function") {
      pointerQuery.addEventListener("change", handlePointerMediaChange);
      cleanups.push(() =>
        pointerQuery.removeEventListener("change", handlePointerMediaChange)
      );
    } else if (typeof pointerQuery.addListener === "function") {
      pointerQuery.addListener(handlePointerMediaChange);
      cleanups.push(() =>
        pointerQuery.removeListener(handlePointerMediaChange)
      );
    }
  }

  // Directional entry-edge ink-wipe curtains
  if (directionalWipe && wipeSelector) {
    /** @param {Event} rawEvent */
    const handlePointerOver = (rawEvent) => {
      const event = /** @type {PointerEvent} */ (rawEvent);
      const target = event.target instanceof Element ? event.target : null;
      const wipeTarget = target?.closest(wipeSelector);
      if (
        !wipeTarget ||
        !(wipeTarget instanceof HTMLElement) ||
        !isWithinRoot(root, wipeTarget)
      ) {
        return;
      }
      const related = event.relatedTarget;
      if (related instanceof Node && wipeTarget.contains(related)) return;
      if (wipeSkipSelector && wipeTarget.closest(wipeSkipSelector)) return;
      const rect = wipeTarget.getBoundingClientRect();
      wipeTarget.dataset.wipe =
        event.clientY - rect.top < rect.height / 2 ? "top" : "bottom";
    };

    root.addEventListener("pointerover", handlePointerOver, { passive: true });
    cleanups.push(() =>
      root.removeEventListener("pointerover", handlePointerOver)
    );
  }

  // Accessible accordions and Expand/Collapse all via delegation
  if (accordion) {
    /** @param {Event} rawEvent */
    const handleClick = (rawEvent) => {
      const target =
        rawEvent.target instanceof Element ? rawEvent.target : null;
      if (!target) return;

      const trigger = target.closest(accordionTriggerSelector);
      if (trigger && isWithinRoot(root, trigger)) {
        const item = trigger.closest(accordionItemSelector);
        if (item && isWithinRoot(root, item)) {
          setAccordionItemOpen(
            item,
            !item.classList.contains(accordionOpenClass),
            accordionCfg
          );
          syncAccordionState(root, accordionCfg);
        }
        return;
      }

      const toggleAllBtn = target.closest(accordionToggleAllSelector);
      if (toggleAllBtn && isWithinRoot(root, toggleAllBtn)) {
        const items = Array.from(root.querySelectorAll(accordionItemSelector));
        const allOpen =
          items.length > 0 &&
          items.every((item) => item.classList.contains(accordionOpenClass));
        const nextOpen = !allOpen;
        for (let i = 0; i < items.length; i += 1) {
          setAccordionItemOpen(items[i], nextOpen, accordionCfg);
        }
        syncAccordionState(root, accordionCfg);
        announce(nextOpen ? expandedStatus : collapsedStatus);
      }
    };

    root.addEventListener("click", handleClick);
    cleanups.push(() => root.removeEventListener("click", handleClick));
    syncAccordionState(root, accordionCfg);
  }

  // Fine-pointer spotlight tracking + magnetic navigation pull
  if ((spotlight && spotlightSelector) || (magneticNav && magneticSelector)) {
    /** @param {Event} rawEvent */
    const handlePointerMove = (rawEvent) => {
      if (!finePointer || reduced) return;
      const event = /** @type {PointerEvent} */ (rawEvent);
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      if (spotlight && spotlightSelector) {
        const stage = target.closest(spotlightSelector);
        if (stage instanceof HTMLElement && isWithinRoot(root, stage)) {
          const rect = stage.getBoundingClientRect();
          if (rect.width && rect.height) {
            const lx = ((event.clientX - rect.left) / rect.width) * 100;
            const ly = ((event.clientY - rect.top) / rect.height) * 100;
            stage.style.setProperty("--lab-x", `${lx.toFixed(1)}%`);
            stage.style.setProperty("--lab-y", `${ly.toFixed(1)}%`);
          }
        }
      }

      if (magneticNav && magneticSelector) {
        const navLink = target.closest(magneticSelector);
        if (navLink instanceof HTMLElement && isWithinRoot(root, navLink)) {
          const rect = navLink.getBoundingClientRect();
          if (rect.width && rect.height) {
            const dx =
              ((event.clientX - rect.left) / rect.width - 0.5) * magStrengthX;
            const dy =
              ((event.clientY - rect.top) / rect.height - 0.5) * magStrengthY;
            navLink.style.setProperty("--mag-x", `${dx.toFixed(1)}px`);
            navLink.style.setProperty("--mag-y", `${dy.toFixed(1)}px`);
          }
        }
      }
    };

    root.addEventListener("pointermove", handlePointerMove, { passive: true });
    cleanups.push(() =>
      root.removeEventListener("pointermove", handlePointerMove)
    );
  }

  if (magneticNav && magneticSelector) {
    /** @param {Event} rawEvent */
    const handlePointerOut = (rawEvent) => {
      const event = /** @type {PointerEvent} */ (rawEvent);
      const target = event.target instanceof Element ? event.target : null;
      const navLink = target?.closest(magneticSelector);
      if (!(navLink instanceof HTMLElement) || !isWithinRoot(root, navLink)) {
        return;
      }
      const related = event.relatedTarget;
      if (related instanceof Node && navLink.contains(related)) return;
      navLink.style.setProperty("--mag-x", "0px");
      navLink.style.setProperty("--mag-y", "0px");
    };

    root.addEventListener("pointerout", handlePointerOut, { passive: true });
    cleanups.push(() =>
      root.removeEventListener("pointerout", handlePointerOut)
    );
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
