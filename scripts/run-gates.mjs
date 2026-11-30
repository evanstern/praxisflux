#!/usr/bin/env node
// run-gates.mjs — the praxisflux CI consumption surface: run selected praxisflux gates against a
// consumer repository. This is what action.yml (the composite GitHub Action) invokes; it also
// runs by hand from any praxisflux checkout:
//
//   node scripts/run-gates.mjs --gates spec-bridge,wiki-freshness [--path <root>]
//                              [--wiki-dir docs/wiki] [--course-dir docs/course]
//                              [--scope full|pr] [--mode enforce|report] [--base <ref>]
//                              [--fanout-max <int>]
//
// Gate names, options, and exit codes are praxisflux's versioned consumer contract
// (docs/consuming-gates.md): exit 0 when every gate passes, 1 when any gate fails — including
// a gate that crashes while running — and 2 on a usage error (unknown gate, missing --gates,
// bad --scope/--mode/--fanout-max). --mode report prints the same lines and always exits 0
// (usage errors still exit 2). GITHUB_STEP_SUMMARY / GITHUB_OUTPUT, when set, get a markdown
// summary and the stale-notes / failed outputs.
// Each failure line names its fix. This same file ships as the @praxisflux/gates npm bin
// (scripts/build-npm.mjs carves the package).
import { appendFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { runAsCli } from "../lib/cli.mjs";
import { checkBridge } from "../spec-bridge/gates/bridge.mjs";
import { validateFreshness, corpusHasLegacyPins } from "../grounding-wiki/gates/freshness.mjs";
import { validateCourse } from "../codebase-to-course/gates/course.mjs";

/** wiki-freshness resolves legacy (verified_against) pins through git history, which a
 *  shallow CI clone doesn't have — catch that up front with the exact fix instead of a wall
 *  of unknown-pin failures. A fully blob-pinned corpus needs no history at all (spec 076 R2),
 *  so this problem applies only while the corpus still has legacy pins. */
function shallowCloneProblem(root, wikiDir) {
  if (!corpusHasLegacyPins(root, wikiDir)) return null;
  const r = spawnSync("git", ["rev-parse", "--is-shallow-repository"], { cwd: root, encoding: "utf8" });
  if (r.status === 0 && r.stdout.trim() === "true")
    return `${root} is a shallow clone — wiki-freshness needs full history to resolve verified_against pins; set "fetch-depth: 0" on actions/checkout`;
  return null;
}

/** Each gate takes {root, wikiDir, courseDir, scope, base, fanoutMax} and returns
 *  {problems, warnings, ok} where ok is the one-line success summary. Only wiki-freshness
 *  reads scope/base/fanoutMax, and also returns stale (the stale note paths). */
export const GATES = {
  "spec-bridge": ({ root }) => {
    const { links, problems, warnings } = checkBridge(root);
    return { problems, warnings, ok: `spec-bridge ok: ${links.length} linked task(s), none exceed their artifacts` };
  },
  "wiki-freshness": ({ root, wikiDir, scope, base, fanoutMax }) => {
    const shallow = shallowCloneProblem(root, wikiDir);
    if (shallow) return { problems: [shallow], warnings: [], ok: "" };
    const { fails, warns, checked, stale } = validateFreshness(root, wikiDir, { scope, base, fanoutMax });
    return { problems: fails, warnings: warns, stale, ok: `wiki-freshness ok: ${checked} note(s) fresh against their pinned sources` };
  },
  "course": ({ root, courseDir }) => {
    const { fails, warns, modules } = validateCourse(join(root, courseDir));
    return { problems: fails, warnings: warns, ok: `course ok: ${modules} module(s) pass the course gate` };
  },
};

/** Validate a requested gate list. Throws on an unknown or empty list — a misspelled gate
 *  must fail the build loudly, never skip silently. These throws are the ONLY usage errors
 *  (exit 2); anything that goes wrong after validation is a gate result, not usage. */
export function validateGateNames(names) {
  if (!names.length) throw new Error(`no gates requested — pass --gates with any of: ${Object.keys(GATES).join(", ")}`);
  for (const n of names)
    if (!GATES[n]) throw new Error(`unknown gate "${n}" — valid gates: ${Object.keys(GATES).join(", ")}`);
}

export const SCOPES = ["full", "pr"];
export const MODES = ["enforce", "report"];

/** Validate the run options (raw CLI strings). Throws on an invalid scope, mode, or
 *  fanout-max — usage errors (exit 2), same as validateGateNames. Returns fanoutMax parsed. */
export function validateOptions({ scope = "full", mode = "enforce", fanoutMax = "2" }) {
  if (!SCOPES.includes(scope)) throw new Error(`invalid --scope "${scope}" — valid: ${SCOPES.join(", ")}`);
  if (!MODES.includes(mode)) throw new Error(`invalid --mode "${mode}" — valid: ${MODES.join(", ")}`);
  if (!/^\d+$/.test(String(fanoutMax))) throw new Error(`invalid --fanout-max "${fanoutMax}" — must be a non-negative integer`);
  return Number(fanoutMax);
}

/** Append the GitHub step summary and step outputs for a run, when env names the files.
 *  failed=true when any gate had problems, regardless of mode. */
export function writeCiFiles(results, mode, env = process.env) {
  if (env.GITHUB_STEP_SUMMARY) {
    const md = [`## praxisflux gates (${mode})`, ""];
    for (const { gate, problems, warnings } of results) {
      md.push(`${problems.length ? "❌" : "✅"} **${gate}**`, "");
      for (const p of problems) md.push(`- ${p}`);
      for (const w of warnings) md.push(`- warn: ${w}`);
      if (problems.length || warnings.length) md.push("");
    }
    appendFileSync(env.GITHUB_STEP_SUMMARY, md.join("\n") + "\n");
  }
  if (env.GITHUB_OUTPUT) {
    const stale = results.flatMap((r) => r.stale ?? []);
    const failed = results.some((r) => r.problems.length);
    appendFileSync(env.GITHUB_OUTPUT, `stale-notes=${stale.join(",")}\nfailed=${failed}\n`);
  }
}

/** Run the named gates against opts.root. Returns [{gate, problems, warnings, ok}].
 *  Throws on an unknown or empty gate list (validateGateNames). An exception thrown WHILE a
 *  gate runs is a gate failure, never a usage error: it becomes a problem on that gate's
 *  result naming the gate and the error, so the CLI exits 1 — the exit code CI consumers
 *  branch on for "a gate did not pass" (docs/consuming-gates.md). */
export function runGates(names, opts) {
  validateGateNames(names);
  return names.map((gate) => {
    try {
      return { gate, ...GATES[gate](opts) };
    } catch (e) {
      return { gate, problems: [`gate "${gate}" crashed while running: ${e.message}`], warnings: [], ok: "" };
    }
  });
}

if (runAsCli(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (name, dflt) => {
    const i = args.indexOf(`--${name}`);
    return i !== -1 && args[i + 1] !== undefined ? args[i + 1] : dflt;
  };
  const mode = opt("mode", "enforce");
  const opts = {
    root: resolve(opt("path", ".")),
    wikiDir: opt("wiki-dir", "docs/wiki"),
    courseDir: opt("course-dir", "docs/course"),
    scope: opt("scope", "full"),
    base: opt("base", undefined),
  };
  const names = opt("gates", "").split(",").map((s) => s.trim()).filter(Boolean);

  // Usage validation alone lives inside the exit-2 try/catch; gate execution happens
  // outside it, so an exception thrown while a gate runs can never masquerade as usage —
  // runGates converts it into that gate's failure result and the run exits 1.
  try {
    validateGateNames(names);
    opts.fanoutMax = validateOptions({ scope: opts.scope, mode, fanoutMax: opt("fanout-max", "2") });
  } catch (e) {
    console.error(`usage error: ${e.message}`);
    process.exit(2);
  }
  const results = runGates(names, opts);
  let failed = 0;
  for (const { gate, problems, warnings, ok } of results) {
    for (const w of warnings) console.log(`[${gate}] warn: ${w}`);
    if (problems.length) {
      failed++;
      console.log(`[${gate}] GATE FAILED (${problems.length} issue(s)):`);
      for (const p of problems) console.log(`  - ${p}`);
    } else {
      console.log(`[${gate}] ${ok}`);
    }
  }
  writeCiFiles(results, mode);
  process.exit(failed && mode === "enforce" ? 1 : 0);
}
