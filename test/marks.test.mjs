// lib/html/marks.html holds the suite mark and one mark per plugin (TASK-0170, spec 095): the
// art matches the decision record, the SVG takes colour from CSS classes only, and nothing is external.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { extractRegion } from "../scripts/sync-shared.mjs";
import { externalLoads } from "../lib/selfcontained.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const page = read("lib/html/marks.html");
const base = read("lib/html/base.html");
const round = read("docs/design/marks/round-1.html");

// name, chosen option, stage — the table in docs/decisions/task-0170-marks.md
const CHOSEN = [
  ["praxisflux", "A", "gate"], ["grounding-wiki", "A", "ground"], ["research", "A", "ground"],
  ["reorient", "A", "plan"], ["spec-bridge", "B", "plan"], ["pdlc", "B", "plan"],
  ["build", "B", "build"], ["team-review", "B", "gate"], ["educate", "A", "teach"],
  ["explainer", "A", "teach"], ["architecture-explorer", "B", "teach"], ["codebase-to-course", "A", "teach"],
];

const region = (name) => {
  const body = extractRegion(page, `praxisflux:${name}`);
  assert.notEqual(body, null, `no praxisflux:${name} region`);
  return body.trim();
};
const svgs = (text) => text.match(/<svg[\s\S]*?<\/svg>/g) ?? [];
const arcs = (text) => text.match(/<circle class="arc [^>]*\/>/g) ?? [];

/** The emblem elements of the chosen option, as round-1.html draws them in its 96px card. */
function chosenArt(name, option) {
  const figure = round.match(/<figure>[\s\S]*?<\/figure>/g).find((f) => f.includes(`<b>${name} ${option}</b>`));
  return figure.match(/<g class="em"[^>]*>([\s\S]*?)<\/g>/)[1];
}

test("marks: the decision record names these options and stages", () => {
  const record = read("docs/decisions/task-0170-marks.md");
  for (const [name, option, stage] of CHOSEN) {
    assert.match(record, new RegExp(`^\\| ${name} \\| ${option} \\| [^|]+ \\| ${stage} \\|$`, "m"), name);
  }
});

test("marks: every name has a mark with five arcs, one stage class and the chosen art", () => {
  const ring = arcs(extractRegion(base, "praxisflux:mark"));
  assert.equal(ring.length, 5);
  for (const [name, option, stage] of CHOSEN) {
    const svg = region(`mark-${name}`);
    assert.equal(svgs(svg).length, 1, name);
    assert.match(svg, /viewBox="0 0 32 32"/, name);
    assert.deepEqual(svg.match(/<svg class="([^"]*)"/)[1].split(" "), ["mark", `mark--${stage}`], name);
    assert.deepEqual(arcs(svg), ring, name);
    const em = svg.match(/<g class="em" transform="translate\(9\.5 9\.5\) scale\(0\.5417\)" stroke-width="2">([\s\S]*?)<\/g>/);
    assert.equal(em?.[1], chosenArt(name, option), name);
  }
});

test("marks: every name has an emblem with the same art", () => {
  for (const [name, option] of CHOSEN) {
    const svg = region(`emblem-${name}`);
    const m = svg.match(/^<svg class="emblem" viewBox="0 0 24 24" stroke-width="2\.2"[^>]*>([\s\S]*)<\/svg>$/);
    assert.equal(m?.[1], chosenArt(name, option), name);
  }
});

test("marks: no SVG sets a colour or a style; each one is named or hidden", () => {
  const all = svgs(page);
  assert.ok(all.length >= 24);
  for (const svg of all) {
    assert.doesNotMatch(svg, /\s(fill|stroke|color|style)\s*=/);
    assert.match(svg.match(/<svg[^>]*>/)[0], /aria-hidden="true"|role="img" aria-label="[^"]+"/);
  }
  assert.ok(all.some((s) => /role="img" aria-label=/.test(s)), "no labelled example");
});

test("marks: every copy of a mark on the page equals its region", () => {
  const canonical = new Set(CHOSEN.flatMap(([n]) => [region(`mark-${n}`), region(`emblem-${n}`)]));
  const unlabelled = (s) => s.replace(/role="img" aria-label="[^"]+"/, 'aria-hidden="true"');
  for (const svg of svgs(page)) assert.ok(canonical.has(unlabelled(svg)), svg.slice(0, 80));
});

test("marks: the file names no external host", () => {
  assert.deepEqual(externalLoads(page), []);
  assert.doesNotMatch(page, /https?:|["'(]\/\//);
});

test("marks: the CSS region reads only suite tokens for colour", () => {
  const css = region("marks-css").replace(/\/\*[\s\S]*?\*\//g, "");
  const tokens = new Set([...extractRegion(base, "praxisflux:tokens").matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  const paints = [...css.matchAll(/(?<![\w-])(fill|stroke|color|background(?:-color)?)\s*:\s*([^;}]+)/g)];
  assert.ok(paints.length >= 3);
  for (const [, prop, value] of paints) {
    const v = value.trim();
    const name = v.match(/^var\((--[\w-]+)\)$/)?.[1];
    assert.ok(v === "none" || tokens.has(name), `${prop}: ${v}`);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\(/i);
});
