#!/usr/bin/env node
/**
 * Verification suite for the Kinetic / Slash Design System Skill repository.
 * Zero external dependencies — run with: node tests/verify_skill.mjs
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const SKILL_DIR = path.join(REPO_ROOT, "skills", "kinetic-slash-design");
const ASSETS_DIR = path.join(SKILL_DIR, "assets");
const REFS_DIR = path.join(SKILL_DIR, "references");

const ATTRIBUTION_URL = "https://x.com/heydamir/status/2127852614994075657";

const ALLOWED_EXTERNAL_HOSTS = new Set([
  "agentskills.io",
  "fonts.googleapis.com",
  "fonts.gstatic.com",
  "x.com",
  "www.w3.org",
  "example.com",
  "example.org",
  "example.dev",
  "acme.dev",
  "acme.example",
  "github.com",
  "linkedin.com",
  "images.example.com",
]);

const ALLOWED_EMAIL_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "example.dev",
  "acme.dev",
  "acme.example",
]);

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err instanceof Error ? err.message : String(err)}`);
  }
}

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

function read(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function checkBalancedCss(source, filename) {
  // Strip CSS comments and single/double-quoted strings before counting braces/parens.
  const stripped = source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/'(?:\\.|[^'\\])*'/g, "''");

  assert.ok(!/\/\*/.test(stripped), `${filename}: unclosed CSS comment`);

  let braces = 0;
  let parens = 0;
  for (let i = 0; i < stripped.length; i += 1) {
    const ch = stripped[i];
    if (ch === "{") braces += 1;
    else if (ch === "}") {
      braces -= 1;
      assert.ok(braces >= 0, `${filename}: unexpected closing '}'`);
    } else if (ch === "(") parens += 1;
    else if (ch === ")") {
      parens -= 1;
      assert.ok(parens >= 0, `${filename}: unexpected closing ')'`);
    }
  }
  assert.equal(braces, 0, `${filename}: unbalanced braces (${braces})`);
  assert.equal(parens, 0, `${filename}: unbalanced parens (${parens})`);
}

console.log("Running Kinetic / Slash Design System Skill verification...\n");

await test("SKILL.md frontmatter and structure conform to Agent Skills standard", () => {
  const skillMdPath = path.join(SKILL_DIR, "SKILL.md");
  const content = read(skillMdPath);
  const fmMatch = content.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(fmMatch, "SKILL.md must begin with YAML frontmatter");

  const fm = fmMatch[1];
  const nameMatch = fm.match(/^name:\s*(.+)$/m);
  const descMatch = fm.match(/^description:\s*(.+)$/m);
  assert.ok(nameMatch, "SKILL.md frontmatter missing 'name'");
  assert.ok(descMatch, "SKILL.md frontmatter missing 'description'");
  assert.equal(nameMatch[1].trim(), "kinetic-slash-design");

  const desc = descMatch[1].trim();
  assert.ok(desc.length <= 1024, `description too long (${desc.length} > 1024)`);
  assert.ok(/Use when\b/i.test(desc), "description must include 'Use when' trigger guidance");

  const lineCount = content.split("\n").length;
  assert.ok(lineCount <= 200, `SKILL.md should stay concise (got ${lineCount} lines)`);
});

await test("plugin.json is valid JSON and points to an existing SVG logo", () => {
  const pluginPath = path.join(REPO_ROOT, "plugin.json");
  const manifest = JSON.parse(read(pluginPath));
  assert.equal(manifest.name, "kinetic-slash-design");
  assert.ok(typeof manifest.displayName === "string" && manifest.displayName.length > 0);
  assert.ok(typeof manifest.description === "string" && manifest.description.length > 0);
  assert.ok(Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length >= 2);
  const logoPath = path.join(REPO_ROOT, manifest.logo);
  assert.ok(fs.existsSync(logoPath), `plugin logo missing: ${manifest.logo}`);
  assert.ok(read(logoPath).includes("<svg"), "logo must be valid SVG markup");
});

await test("All relative markdown links across README, SKILL.md, and references resolve", () => {
  const mdFiles = walkFiles(REPO_ROOT).filter((f) => f.endsWith(".md"));
  assert.ok(mdFiles.length >= 7, "Expected README + SKILL.md + 5 reference docs");

  const linkRe = /\[[^\]]*\]\(([^)]+)\)/g;
  for (const mdFile of mdFiles) {
    // Ignore fenced code blocks when scanning links
    const withoutCode = read(mdFile).replace(/```[\s\S]*?```/g, "");
    let match;
    while ((match = linkRe.exec(withoutCode)) !== null) {
      const rawTarget = match[1].trim();
      if (
        rawTarget.startsWith("http://") ||
        rawTarget.startsWith("https://") ||
        rawTarget.startsWith("mailto:") ||
        rawTarget.startsWith("#")
      ) {
        continue;
      }
      const cleanTarget = rawTarget.split("#")[0].split("?")[0];
      if (!cleanTarget) continue;
      const resolved = path.resolve(path.dirname(mdFile), cleanTarget);
      assert.ok(
        fs.existsSync(resolved),
        `Broken relative link in ${path.relative(REPO_ROOT, mdFile)}: ${rawTarget}`,
      );
    }
  }
});

await test("All CSS assets parse with balanced delimiters and expose customization hooks", () => {
  const tokensCss = read(path.join(ASSETS_DIR, "tokens.css"));
  const palettesCss = read(path.join(ASSETS_DIR, "palettes.css"));
  const kineticCss = read(path.join(ASSETS_DIR, "kinetic.css"));

  checkBalancedCss(tokensCss, "tokens.css");
  checkBalancedCss(palettesCss, "palettes.css");
  checkBalancedCss(kineticCss, "kinetic.css");

  assert.ok(tokensCss.includes("--ks-texture-scale:"), "tokens.css missing --ks-texture-scale");
  assert.ok(tokensCss.includes("--ks-aurora-scale:"), "tokens.css missing --ks-aurora-scale");
  assert.ok(tokensCss.includes("@property --aurora-angle"), "tokens.css missing Houdini @property");
  assert.ok(palettesCss.includes("var(--ks-texture-scale"), "palettes.css must wire --ks-texture-scale");
  assert.ok(palettesCss.includes("var(--ks-aurora-scale"), "palettes.css must wire --ks-aurora-scale");
  assert.ok(kineticCss.includes('[data-ks-motion="none"]'), "kinetic.css missing data-ks-motion='none'");
  assert.ok(kineticCss.includes('[data-ks-motion="reduced"]'), "kinetic.css missing data-ks-motion='reduced'");
  assert.ok(kineticCss.includes("prefers-reduced-motion: reduce"), "kinetic.css missing reduced-motion fallback");
});

await test("All JS assets pass `node --check` and export clean ES module APIs", async () => {
  const jsFiles = ["theme-bootstrap.js", "gravity-field.js", "ink-wipe.js"];
  for (const file of jsFiles) {
    const full = path.join(ASSETS_DIR, file);
    execFileSync(process.execPath, ["--check", full], { stdio: "pipe" });
  }

  const themeMod = await import(pathToFileURL(path.join(ASSETS_DIR, "theme-bootstrap.js")).href);
  const gravityMod = await import(pathToFileURL(path.join(ASSETS_DIR, "gravity-field.js")).href);
  const wipeMod = await import(pathToFileURL(path.join(ASSETS_DIR, "ink-wipe.js")).href);

  assert.equal(themeMod.PALETTES.length, 21);
  assert.equal(themeMod.PALETTE_IDS.length, 21);
  assert.equal(themeMod.DEFAULT_SITE_PALETTE, "cedar-smoke");
  assert.equal(typeof themeMod.buildInlineThemeBootstrapScript, "function");
  assert.equal(typeof themeMod.installAppearancePersistence, "function");

  assert.equal(gravityMod.GRAVITY_COUNT, 82);
  assert.equal(typeof gravityMod.createStarSpecs, "function");
  assert.equal(typeof gravityMod.mountGravityField, "function");
  assert.equal(gravityMod.createStarSpecs(40).length, 40);

  assert.equal(typeof wipeMod.mountKineticInteractions, "function");
});

await test("Zero-FOUC inline bootstrap script executes cleanly and self-heals invalid palettes", async () => {
  const themeMod = await import(pathToFileURL(path.join(ASSETS_DIR, "theme-bootstrap.js")).href);
  const scriptSrc = themeMod.buildInlineThemeBootstrapScript({
    storagePrefix: "demo",
    defaultPalette: "cedar-smoke",
  });

  function runBootstrap({ storedTheme, storedPalette, osDark, defaultPalette = "cedar-smoke" }) {
    const store = new Map();
    if (storedTheme !== undefined) store.set("demo-theme", storedTheme);
    if (storedPalette !== undefined) store.set("demo-palette", storedPalette);
    const attrs = new Map();
    const dataset = { defaultPalette };
    const style = { colorScheme: "" };
    const sandbox = {
      document: {
        documentElement: {
          dataset,
          style,
          setAttribute(k, v) {
            attrs.set(k, v);
          },
        },
      },
      localStorage: {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
      },
      window: {
        matchMedia: () => ({ matches: osDark }),
      },
    };
    vm.runInNewContext(scriptSrc, sandbox);
    return { dataset, style, attrs, store };
  }

  // Case 1: system dark + default palette
  const r1 = runBootstrap({ osDark: true });
  assert.equal(r1.dataset.theme, "system");
  assert.equal(r1.attrs.get("data-resolved-theme"), "dark");
  assert.equal(r1.dataset.palette, "cedar-smoke");
  assert.equal(r1.style.colorScheme, "");

  // Case 2: explicit light + valid override
  const r2 = runBootstrap({ storedTheme: "light", storedPalette: "kyoto-dusk", osDark: true });
  assert.equal(r2.dataset.theme, "light");
  assert.equal(r2.attrs.get("data-resolved-theme"), "light");
  assert.equal(r2.dataset.palette, "kyoto-dusk");
  assert.equal(r2.style.colorScheme, "light");

  // Case 3: corrupt palette gets self-healed to default
  const r3 = runBootstrap({ storedTheme: "dark", storedPalette: "not-a-palette", osDark: false });
  assert.equal(r3.dataset.palette, "cedar-smoke");
  assert.equal(r3.store.has("demo-palette"), false);
});

await test("All 21 palette IDs stay in 1:1 parity across JS, CSS, and documentation", async () => {
  const themeMod = await import(pathToFileURL(path.join(ASSETS_DIR, "theme-bootstrap.js")).href);
  const palettesCss = read(path.join(ASSETS_DIR, "palettes.css"));
  const palettesDoc = read(path.join(REFS_DIR, "palettes-and-theming.md"));

  const cssPaletteIds = new Set(
    [...palettesCss.matchAll(/\[data-palette="([a-z0-9-]+)"\]/g)]
      .map((m) => m[1])
      .filter((id) => id !== "midnight-cobalt"),
  );

  assert.equal(cssPaletteIds.size, 20, `Expected 20 textured palettes in palettes.css, got ${cssPaletteIds.size}`);

  for (const p of themeMod.PALETTES) {
    assert.ok(palettesDoc.includes(p.id), `palettes-and-theming.md missing palette ID: ${p.id}`);
    if (p.id !== "midnight-cobalt") {
      assert.ok(cssPaletteIds.has(p.id), `palettes.css missing palette block: ${p.id}`);
    }
  }
});

await test("All CSS custom properties in tokens.css are documented in tokens-and-typography.md", () => {
  const tokensCss = read(path.join(ASSETS_DIR, "tokens.css"));
  const tokensDoc = read(path.join(REFS_DIR, "tokens-and-typography.md"));

  const declaredVars = new Set(
    [...tokensCss.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]),
  );
  for (const prop of declaredVars) {
    assert.ok(
      tokensDoc.includes(prop),
      `tokens-and-typography.md missing token documentation for ${prop}`,
    );
  }
});

await test("Palette attribution for @heydamir is present across docs and palette assets", () => {
  const mustCredit = [
    path.join(REPO_ROOT, "README.md"),
    path.join(SKILL_DIR, "SKILL.md"),
    path.join(REFS_DIR, "palettes-and-theming.md"),
    path.join(ASSETS_DIR, "palettes.css"),
    path.join(ASSETS_DIR, "theme-bootstrap.js"),
  ];
  for (const file of mustCredit) {
    const txt = read(file);
    assert.ok(
      txt.includes(ATTRIBUTION_URL),
      `${path.relative(REPO_ROOT, file)} missing attribution URL ${ATTRIBUTION_URL}`,
    );
  }
});

await test("Generic privacy, secret, email, path, and URL hygiene check across all files", () => {
  const files = walkFiles(REPO_ROOT);

  const secretPatterns = [
    /\bgho_[A-Za-z0-9_]{16,}\b/,
    /\bghp_[A-Za-z0-9_]{16,}\b/,
    /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
    /\bAKIA[0-9A-Z]{16}\b/,
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    /\bsk-[A-Za-z0-9]{20,}\b/,
  ];

  const localPathRe = /(?:\/Users\/[A-Za-z0-9._-]+|\/home\/[A-Za-z0-9._-]+|[A-Z]:\\Users\\[A-Za-z0-9._-]+)/g;
  const emailRe = /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;
  const urlRe = /https?:\/\/([^/\s"'`<>)]+)/g;

  for (const file of files) {
    const rel = path.relative(REPO_ROOT, file);
    if (rel === path.join("tests", "verify_skill.mjs")) continue;
    const content = read(file);

    for (const pat of secretPatterns) {
      assert.ok(!pat.test(content), `Potential secret pattern matched in ${rel}`);
    }

    const pathMatch = content.match(localPathRe);
    assert.ok(!pathMatch, `Local user path leaked in ${rel}: ${pathMatch?.[0]}`);

    let em;
    while ((em = emailRe.exec(content)) !== null) {
      const domain = em[1].toLowerCase();
      assert.ok(
        ALLOWED_EMAIL_DOMAINS.has(domain),
        `Non-placeholder email domain in ${rel}: ${em[0]}`,
      );
    }

    let um;
    while ((um = urlRe.exec(content)) !== null) {
      const host = um[1].toLowerCase();
      assert.ok(
        ALLOWED_EXTERNAL_HOSTS.has(host),
        `Unexpected external host in ${rel}: https://${host}`,
      );
    }
  }
});

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
