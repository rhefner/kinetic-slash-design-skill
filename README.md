# Kinetic / Slash Design System Skill

A portable, framework-agnostic [Agent Skill](https://agentskills.io) that equips any AI coding agent to design and build gallery-editorial websites in the **Kinetic / Slash** visual language — complete with drop-in CSS/JS starter assets and independent dials for flair, graphics, textures, palettes, and motion.

## What's Inside

- **Sculptural dual-voice typography:** `Bricolage Grotesque` (tight-tracked display), italic `Instrument Serif` (accent phrases), `DM Sans` (body prose), and OS monospace (`tabular-nums` for dates, counts, code, and keycaps).
- **21 Light & Dark textured palettes:** One smooth baseline (`midnight-cobalt`) plus 20 textured gradient palettes (hatching, flow lines, film grain, digits, ring halftones, engraving, LED matrix, hex dots, fluted glass, waves, contours, ASCII, braille, mezzotint, diamonds, Bayer/pixel dither, CRT scanlines, 45° halftone) with zero-FOUC `<head>` bootstrap and SPA/bfcache persistence.
- **Pure-CSS choreography first:** Cross-document View Transitions, `@supports (animation-timeline: scroll() / view())` progress thread and section emergence, Houdini `@property` aurora drift, spring-eased `0fr -> 1fr` accordions, and directional `clip-path` ink-wipe curtains.
- **Optional `GravityField` physics canvas:** Deterministic 82-star 2D R2 plastic-constant constellation with Gaussian headline quiet-zone attenuation, pointer gravity well, orbital swirl, click shockwaves, live palette reactivity, offscreen auto-pause, and reduced-motion static rendering.
- **Complete editorial layout & widget patterns:** Sticky blurred header, push-down mobile drawer, full-bleed hero + frosted 3-column identity strip, ruled ledger rows, `68ch` article reader with sticky TOC scrollspy + code copy + callouts + `<dialog>` lightbox, tonal feature chapters, `Cmd/Ctrl+K` ARIA combobox command palette, anti-scrape contact dialog, and Lucide-compatible iconography.

## Dialable Flair Levels (0–3)

Point an agent at this skill and ask for the exact level of visual restraint or expressiveness your project needs:

| Level | Name | Textures & Aurora | Motion | Hero Visual | Palettes |
| --- | --- | --- | --- | --- | --- |
| **0** | Pure Swiss Editorial | Flat (`0` / `0`) | `data-ks-motion="none"` | Typography + hairline rules only | Single fixed light/dark pair |
| **1** | Tactile Print | Subtle (`0.45` / `0.5`) | `data-ks-motion="reduced"` | Subtle wash or static SVG | 1–6 curated palettes |
| **2** | Kinetic Editorial *(default)* | Balanced (`1` / `1`) | Full CSS scroll/view + ink-wipe | Calm or full `GravityField` | Default + Light/Dark/System pill |
| **3** | Full Expressive Studio | Rich (`1.25` / `1`) | Full kinetic + magnetic nav + spotlight | Full 82-star `GravityField` + shockwaves | Full 21-palette switcher + live preview |

Every axis (palette subset, custom brand accent, monogram letters, texture scale, canvas density, pointer interactions, and density) can also be tuned independently — see [customization-dials.md](skills/kinetic-slash-design/references/customization-dials.md).

## Using This Skill With Any Coding Agent

This repository follows the cross-agent `skills/<name>/SKILL.md` standard (plus a root `plugin.json` manifest), so it works across Claude Code, Codex, Gemini CLI, OpenCode, Cursor, Antigravity, Pi, and other skill-aware agents.

### Option 1: Install via `skills` CLI

```bash
npx skills add <repo-url>
```

### Option 2: Clone directly into your agent skills directory

```bash
git clone <repo-url> /tmp/kinetic-slash-design-skill
cp -R /tmp/kinetic-slash-design-skill/skills/kinetic-slash-design ~/.agents/skills/kinetic-slash-design
```

*(For project-scoped installs, copy `skills/kinetic-slash-design` into `.agents/skills/` or `.claude/skills/` inside your project.)*

### Option 3: Point an agent straight at the repository

Give your agent the repository URL or local path and prompt with your desired customization:

> "Use the `kinetic-slash-design` skill to design a portfolio for an architect at **Flair Level 1 (Tactile Print)**, locked to the **Cedar Smoke** palette with subtle paper flow-lines, zero canvas physics, and an Open-Slash `m/` monogram."

> "Use `kinetic-slash-design` at **Flair Level 3** to build our product studio landing page. Keep the 21-palette switcher, full 82-star `GravityField`, directional ink-wipes, and a `Cmd+K` navigation dialog, but swap the baseline accent from cobalt to forest emerald."

> "Apply `kinetic-slash-design` at **Flair Level 0 (Pure Swiss Editorial)** for a technical handbook: flat background, no scroll animations, `68ch` article layout with sticky desktop TOC, callouts, and code-copy buttons."

## Repository Structure

```text
.
├── README.md
├── LICENSE
├── plugin.json
├── assets/
│   └── logo.svg
├── skills/
│   └── kinetic-slash-design/
│       ├── SKILL.md                           # Main skill entrypoint & workflow
│       ├── references/
│       │   ├── customization-dials.md         # Flair 0–3, hero modes, accents, monograms, anti-patterns
│       │   ├── tokens-and-typography.md       # 76 CSS tokens, fluid clamp() type scale, radii, shadows, z-index
│       │   ├── palettes-and-theming.md        # 21 textured palettes, FOUC bootstrap, SPA persistence, picker UX
│       │   ├── layout-and-components.md       # Grids, chrome, editorial pages, prose/TOC, modals, breakpoints
│       │   └── motion-and-canvas.md           # Easing, View Transitions, scroll/view timelines, ink-wipe, GravityField math
│       └── assets/
│           ├── tokens.css                     # Drop-in Light/Dark base tokens & customization knobs
│           ├── palettes.css                   # Drop-in 20 textured palettes + shared semantic derivations
│           ├── kinetic.css                    # Drop-in motion, ink-wipes, scroll timelines & reduced-motion
│           ├── theme-bootstrap.js             # Zero-FOUC inline script builder + 21-palette metadata + persistence
│           ├── gravity-field.js               # Framework-agnostic GravityField canvas engine
│           └── ink-wipe.js                    # Directional wipe, magnetic nav, spotlight & accordion controller
└── tests/
    └── verify_skill.mjs                       # Zero-dependency Node verification & hygiene suite
```

## Verification

Run the built-in contract, syntax, palette-parity, runtime-bootstrap, and privacy-hygiene checks with Node 20+:

```bash
node tests/verify_skill.mjs
```

## Attribution

The 20 textured gradient color palettes (`01` `indigo-hour` through `20` `red-horizon`) are adapted from **Damir Sokolovsky** (`@heydamir`), ["20 textured gradients for your next project"](https://x.com/heydamir/status/2127852614994075657).

## License

MIT — see [LICENSE](LICENSE).
