// The course stylesheet takes the praxis suite palette (spec 084, R2/R3/R6): each mapped course
// token equals its suite value in light and dark, and each text pair keeps 4.5:1 (WCAG).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { extractRegion } from "../scripts/sync-shared.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const suite = extractRegion(read("lib/html/base.html"), "praxisflux:tokens");
const css = read("codebase-to-course/skills/codebase-to-course/references/styles.css");

/** The custom properties declared in the first block of `source` that opens with `opener`. */
function block(source, opener) {
  const m = source.match(new RegExp(`^[ \\t]*${opener}\\s*\\{([^{}]*)\\}`, "m"));
  assert.ok(m, `no token block matches ${opener}`);
  const body = m[1].replace(/\/\*[\s\S]*?\*\//g, "");
  return Object.fromEntries([...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((d) => [d[1], d[2].trim()]));
}

const suiteLight = block(suite, ":root");
const suiteDark = block(suite, ':root\\[data-theme="dark"\\]');
const light = block(css, ":root");
const darkOverrides = block(css, ':root\\[data-theme="dark"\\]');
const dark = { ...light, ...darkOverrides };

const MAP = {
  "--color-bg": "--bg",
  "--color-bg-warm": "--chip",
  "--color-surface-warm": "--chip",
  "--color-surface": "--card",
  "--color-text": "--ink",
  "--color-text-secondary": "--muted",
  "--color-text-muted": "--muted",
  "--color-info": "--muted",
  "--color-border": "--line",
  "--color-border-light": "--line",
  "--color-accent": "--accent",
  "--color-accent-ink": "--accent-ink",
  "--color-accent-light": "--callout-bg",
  "--color-success": "--good",
  "--color-success-light": "--ok-bg",
  "--color-error": "--bad",
  "--color-error-light": "--bad-bg",
  "--color-info-light": "--chip",
  ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`--color-actor-${n}`, `--series-${n}`])),
};

// The code block is dark in both themes, so every code token takes a suite DARK value.
const CODE_GROUND = "--color-bg-code";
const CODE_TEXT = {
  "--color-text-code": "--ink",
  "--color-code-keyword": "--later",
  "--color-code-string": "--good",
  "--color-code-function": "--series-1",
  "--color-code-comment": "--muted",
  "--color-code-number": "--accent",
  "--color-code-property": "--warn",
  "--color-code-operator": "--series-3",
  "--color-code-tag": "--bad",
};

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

/** The pairs below 4.5:1, as readable lines. */
const below = (tokens, pairs) => pairs
  .map(([fg, bg]) => [fg, bg, contrast(tokens[fg], tokens[bg])])
  .filter(([, , ratio]) => ratio < 4.5)
  .map(([fg, bg, ratio]) => `${fg} on ${bg}: ${ratio.toFixed(2)}`);

const PAIRS = ["--color-text", "--color-text-secondary", "--color-accent", "--color-success", "--color-error"]
  .flatMap((fg) => ["--color-bg", "--color-bg-warm", "--color-surface"].map((bg) => [fg, bg]));

for (const [mode, tokens, from] of [["light", light, suiteLight], ["dark", dark, suiteDark]]) {
  test(`course tokens: every mapped colour equals its suite token in ${mode}`, () => {
    for (const [course, name] of Object.entries(MAP)) assert.equal(tokens[course], from[name], `${course} != ${name}`);
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(from["--bg"].slice(i, i + 2), 16));
    assert.equal(tokens["--nav-bg"], `rgba(${r},${g},${b},0.92)`);
  });

  test(`course tokens: every text pair is at least 4.5:1 in ${mode}`, () => {
    assert.deepEqual(below(tokens, PAIRS), []);
  });
}

test("course tokens: accent hover and muted are mixes of the accent", () => {
  assert.equal(light["--color-accent-hover"], "color-mix(in srgb, var(--color-accent) 85%, var(--color-text))");
  assert.equal(light["--color-accent-muted"], "color-mix(in srgb, var(--color-accent) 60%, var(--color-bg))");
});

test("course tokens: the font stacks are the suite stacks", () => {
  for (const [course, name] of [["--font-display", "--serif"], ["--font-body", "--sans"], ["--font-mono", "--mono"]]) {
    assert.equal(light[course], suiteLight[name], `${course} != ${name}`);
  }
});

test("course code block: one dark ground and suite dark colours, each at least 4.5:1", () => {
  assert.equal(light[CODE_GROUND], suiteDark["--chip"]);
  for (const [course, name] of Object.entries(CODE_TEXT)) assert.equal(light[course], suiteDark[name], `${course} != ${name}`);
  for (const name of [CODE_GROUND, ...Object.keys(CODE_TEXT)]) assert.ok(!(name in darkOverrides), `${name} must not change in dark`);
  assert.deepEqual(below(light, Object.keys(CODE_TEXT).map((fg) => [fg, CODE_GROUND])), []);
});

test("course stylesheet: colour literals live only in the token blocks", () => {
  const rules = css.slice(css.indexOf("/* ── RESET & BASE"));
  assert.doesNotMatch(rules, /#[0-9a-f]{3,8}\b|rgba?\(|:\s*(white|black)\b/i);
});
