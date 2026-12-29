#!/usr/bin/env node
// sync-shared.mjs — stamp shared visual-contract regions from their canonical sources into
// consumers.
//
// Some shared content must live INSIDE consumer files as a literal copy (a planted template
// can't import at runtime): the theme contract from lib/html/base.html, the tooltip snippet
// from lib/toolkit/tooltip.md, the handoff protocol from docs/handoff-protocol.md (shipped on
// the lib/ chassis so skills can reference it at install time). Each canonical source wraps
// its shareable body in marker lines
// (`<name>:start` / `<name>:end`); consumers carry the same markers, and this script re-stamps
// the bodies so they can never drift by hand-maintenance. test/sync-shared.test.mjs runs the
// same comparison, so drift fails the pre-commit suite.
//
//   node scripts/sync-shared.mjs           # stamp all consumers from their sources
//   node scripts/sync-shared.mjs --check   # exit 1 if any consumer region differs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { runAsCli } from "../lib/cli.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");

export const SYNCS = [
  { source: "lib/html/base.html",
    regions: ["praxisflux:tokens", "praxisflux:theme",
      // The mark sits inside the stamp markup, so it precedes the stamp here and in consumers.
      "praxisflux:mark-css", "praxisflux:mark", "praxisflux:stamp-css", "praxisflux:stamp"],
    consumers: ["educate/templates/.template/deck.html"] },
  { source: "lib/toolkit/tooltip.md",
    regions: ["praxisflux:tooltip-css", "praxisflux:tooltip-js"],
    consumers: ["educate/templates/.template/deck.html"] },
  // The plugin marks page: its own SVG and CSS, the suite tokens stamped from the base.
  { source: "lib/html/base.html",
    regions: ["praxisflux:tokens"],
    consumers: ["lib/html/marks.html"] },
  // Explainer's page shells: the mark and stamp CSS go in the shared sheet, the mark markup
  // in both shell templates.
  { source: "lib/html/base.html",
    regions: ["praxisflux:mark-css", "praxisflux:stamp-css"],
    consumers: ["explainer/core/shell/shell.css"] },
  { source: "lib/html/base.html",
    regions: ["praxisflux:mark"],
    consumers: ["explainer/core/shell/shell.single.html", "explainer/core/shell/shell.multi.html"] },
  // The handoff protocol: canonical at repo root (docs/), stamped onto the lib/ chassis so
  // `${CLAUDE_PLUGIN_ROOT}/lib/handoff-protocol.md` resolves from every installed plugin.
  { source: "docs/handoff-protocol.md",
    regions: ["praxisflux:handoff-protocol"],
    consumers: ["lib/handoff-protocol.md"] },
  // codebase-to-course: the mark and the stamp line. The course keeps its own token names,
  // so it takes these regions only.
  { source: "lib/html/base.html",
    regions: ["praxisflux:mark-css", "praxisflux:stamp-css"],
    consumers: ["codebase-to-course/skills/codebase-to-course/references/styles.css"] },
  { source: "lib/html/base.html",
    regions: ["praxisflux:mark"],
    consumers: ["codebase-to-course/skills/codebase-to-course/references/_footer.html"] },
];

/** The text between the `<name>:start` and `<name>:end` marker lines (markers excluded). */
export function extractRegion(text, name) {
  const re = new RegExp(`^.*${name}:start.*$\\n([\\s\\S]*?)^.*${name}:end.*$`, "m");
  const m = text.match(re);
  return m ? m[1] : null;
}

/** Replace the region's body in `text` with `body`, keeping the marker lines. */
export function stampRegion(text, name, body) {
  const re = new RegExp(`(^.*${name}:start.*$\\n)[\\s\\S]*?(^.*${name}:end.*$)`, "m");
  return text.replace(re, (_, start, end) => start + body + end);
}

export function driftReport(root = repo) {
  const problems = [];
  for (const { source, regions, consumers } of SYNCS) {
    const src = readFileSync(join(root, source), "utf8");
    for (const consumer of consumers) {
      const dst = readFileSync(join(root, consumer), "utf8");
      for (const name of regions) {
        const canonical = extractRegion(src, name), copy = extractRegion(dst, name);
        if (canonical === null) problems.push(`${source}: region ${name} has no markers`);
        else if (copy === null) problems.push(`${consumer}: region ${name} has no markers`);
        else if (canonical !== copy) problems.push(`${consumer}: region ${name} drifted from ${source} (run scripts/sync-shared.mjs)`);
      }
    }
  }
  return problems;
}

if (runAsCli(import.meta.url)) {
  if (process.argv.includes("--check")) {
    const problems = driftReport();
    for (const p of problems) console.error(p);
    if (problems.length) process.exit(1);
    console.log("shared regions in sync");
  } else {
    for (const { source, regions, consumers } of SYNCS) {
      const src = readFileSync(join(repo, source), "utf8");
      for (const consumer of consumers) {
        const p = join(repo, consumer);
        let dst = readFileSync(p, "utf8");
        for (const name of regions) {
          const body = extractRegion(src, name);
          if (body === null) { console.error(`${source}: region ${name} has no markers`); process.exit(1); }
          if (extractRegion(dst, name) === null) { console.error(`${consumer}: region ${name} has no markers`); process.exit(1); }
          dst = stampRegion(dst, name, body);
        }
        writeFileSync(p, dst);
        console.log(`stamped ${regions.join(", ")} → ${consumer}`);
      }
    }
  }
}
