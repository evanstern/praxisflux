// Explainer's default brand takes the suite palette (spec 082 R1, R2): every --ex-* value equals
// its suite token in lib/html/base.html, and every text pair is at least 4.5:1, in light and dark.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { extractRegion } from "../../scripts/sync-shared.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const suite = extractRegion(read("lib/html/base.html"), "praxisflux:tokens");
const brand = read("explainer/core/brand/neutral.css");

/** The custom properties declared in the block of `css` that opens with `opener`. */
function block(css, opener) {
  const m = css.match(new RegExp(`^[ \\t]*${opener}\\s*\\{([^{}]*)\\}`, "m"));
  assert.ok(m, `no token block matches ${opener}`);
  return Object.fromEntries([...m[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((d) => [d[1], d[2].trim()]));
}

const MEDIA = "@media \\(prefers-color-scheme: dark\\)\\s*\\{\\s*";
const FORCED = ':root\\[data-theme="dark"\\]';
const MODES = [
  ["light", block(suite, ":root"), block(brand, ":root")],
  ["dark (OS)", block(suite, `${MEDIA}:root`), block(brand, `${MEDIA}:root:not\\(\\[data-theme="light"\\]\\)`)],
  ["dark (toggle)", block(suite, FORCED), block(brand, FORCED)],
];

// R1: suite token -> the --ex-* tokens that take its value.
const R1 = {
  "bg": ["bg"],
  "card": ["bg-elevated"],
  "chip": ["bg-sunken", "callout-key-bg", "callout-aside-bg"],
  "ink": ["ink", "diagram-text", "callout-key"],
  "muted": ["ink-muted", "ink-faint", "diagram-text-muted", "callout-aside", "code-comment", "code-punct"],
  "line": ["border"],
  "line-strong": ["border-strong", "diagram-line"],
  "accent": ["accent", "diagram-new", "callout-note"],
  "accent-ink": ["accent-ink"],
  "callout-bg": ["accent-soft", "diagram-new-bg", "callout-note-bg"],
  "focus": ["focus"],
  "good": ["diagram-same", "status-good", "code-string"],
  "ok-bg": ["diagram-same-bg", "status-good-bg"],
  "warn": ["diagram-changed", "status-caution", "callout-caution", "code-function"],
  "warn-bg": ["diagram-changed-bg", "status-caution-bg", "callout-caution-bg"],
  "bad": ["status-bad", "code-number"],
  "bad-bg": ["status-bad-bg"],
  "later": ["code-keyword"],
};

const GROUNDS = ["bg", "bg-elevated", "bg-sunken"];
const TEXT = [
  "ink", "ink-muted", "ink-faint", "accent", "diagram-text", "diagram-text-muted",
  "status-good", "status-caution", "status-bad",
  "code-keyword", "code-string", "code-comment", "code-number", "code-function", "code-punct",
];
const TINTED = [
  "status-good", "status-caution", "status-bad", "diagram-same", "diagram-changed", "diagram-new",
  "callout-note", "callout-caution", "callout-key", "callout-aside",
];
const PAIRS = [
  ...TEXT.flatMap((fg) => GROUNDS.map((bg) => [fg, bg])),
  ...TINTED.map((fg) => [fg, `${fg}-bg`]),
  ["accent-ink", "accent"],
];

function luminance(hex) {
  assert.match(hex ?? "", /^#[0-9a-f]{6}$/i, `not a six-digit hex colour: ${hex}`);
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

for (const [mode, suiteTokens, tokens] of MODES) {
  test(`explainer brand: every value matches its suite token in ${mode}`, () => {
    const expected = Object.fromEntries(Object.entries(R1).flatMap(([from, names]) =>
      names.map((name) => [`--ex-${name}`, suiteTokens[`--${from}`]])));
    const { "--ex-shadow": shadow, ...colours } = tokens;
    assert.deepEqual(colours, expected);
    const tints = [...shadow.matchAll(/rgba\(([^)]*),[^,)]*\)/g)].map((m) => m[1].replace(/\s/g, ""));
    assert.deepEqual(tints, ["0,0,0", "0,0,0"], "--ex-shadow uses black");
  });

  test(`explainer brand: every text pair is at least 4.5:1 in ${mode}`, () => {
    const failing = PAIRS
      .map(([fg, bg]) => [fg, bg, contrast(tokens[`--ex-${fg}`], tokens[`--ex-${bg}`])])
      .filter(([, , ratio]) => ratio < 4.5)
      .map(([fg, bg, ratio]) => `--ex-${fg} on --ex-${bg}: ${ratio.toFixed(2)}`);
    assert.deepEqual(failing, []);
  });
}
