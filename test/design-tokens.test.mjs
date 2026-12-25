// The suite tokens in lib/html/base.html keep every text pair readable (WCAG 4.5:1) and every
// series colour visible as a graphic (3:1) in light and dark, the duplicated theme blocks agree, and the region loads nothing external.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { extractRegion } from "../scripts/sync-shared.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const region = extractRegion(readFileSync(join(here, "..", "lib/html/base.html"), "utf8"), "praxisflux:tokens");

/** The custom properties declared in the block that opens with `opener`. */
function block(opener) {
  const m = region.match(new RegExp(`^[ \\t]*${opener}\\s*\\{([^{}]*)\\}`, "m"));
  assert.ok(m, `no token block matches ${opener}`);
  return Object.fromEntries([...m[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((d) => [d[1], d[2].trim()]));
}

const light = block(":root");
const dark = block("@media \\(prefers-color-scheme: dark\\)\\s*\\{\\s*:root");
const forcedDark = block(':root\\[data-theme="dark"\\]');
const forcedLight = block(':root\\[data-theme="light"\\]');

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

const onGround = ["--ink", "--muted", "--accent", "--accent2", "--good", "--warn", "--bad", "--later"];
const PAIRS = [
  ...onGround.flatMap((fg) => [[fg, "--bg"], [fg, "--card"]]),
  ["--good", "--ok-bg"], ["--warn", "--warn-bg"], ["--bad", "--bad-bg"], ["--later", "--later-bg"],
  ["--accent-ink", "--accent"],
];
const SERIES_PAIRS = [1, 2, 3, 4, 5].flatMap((n) => [[`--series-${n}`, "--bg"], [`--series-${n}`, "--card"]]);

/** The pairs that fall below `floor`, as readable lines. */
const below = (tokens, pairs, floor) => pairs
  .map(([fg, bg]) => [fg, bg, contrast(tokens[fg], tokens[bg])])
  .filter(([, , ratio]) => ratio < floor)
  .map(([fg, bg, ratio]) => `${fg} on ${bg}: ${ratio.toFixed(2)}`);

for (const [mode, tokens] of [["light", light], ["dark", dark]]) {
  test(`design tokens: every text pair is at least 4.5:1 in ${mode}`, () => {
    assert.deepEqual(below(tokens, PAIRS, 4.5), []);
  });

  test(`design tokens: series colours are graphics only, at least 3:1 in ${mode}`, () => {
    assert.deepEqual(below(tokens, SERIES_PAIRS, 3), []);
  });
}

test("design tokens: the light theme block agrees with the default block", () => {
  // Font stacks are theme-independent, so only the default block declares them.
  const { "--serif": _serif, "--sans": _sans, "--mono": _mono, ...colours } = light;
  assert.deepEqual(forcedLight, colours);
});

test("design tokens: the two dark blocks agree", () => {
  assert.deepEqual(forcedDark, dark);
});

test("design tokens: the region loads nothing external", () => {
  assert.doesNotMatch(region, /https?:/i);
});
