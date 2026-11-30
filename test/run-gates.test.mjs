// Tests for scripts/run-gates.mjs — the CI consumption surface (action.yml's runner).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, symlinkSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";

import { runGates, GATES, validateOptions, writeCiFiles } from "../scripts/run-gates.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const opts = (root, extra = {}) => ({ root, wikiDir: "docs/wiki", courseDir: "docs/course", ...extra });

test("run-gates: unknown or empty gate lists are usage errors, never silent skips", () => {
  assert.throws(() => runGates(["wiki-freshnes"], opts(repo)), /unknown gate "wiki-freshnes".*valid gates/s);
  assert.throws(() => runGates([], opts(repo)), /no gates requested/);
});

// This repo's OWN spec-bridge/wiki-freshness state used to be asserted here. It moved out of
// `node --test` in spec 057: it is a repo-STATE self-check, not a test of runGates' behavior,
// and mid-PR it is red BY CONSTRUCTION (the re-pin follows the source commit; a claimed card
// precedes its merged spec dir). In the per-commit path it blocked every commit until the work
// doctrine sequences last had landed — which trained `--no-verify` (2026-08-02, TASK-100/93) and
// amplified one red gate into ~50 findings, one per Done-eligible spec (2026-08-27, TASK-102).
// It now runs where end-state invariants belong — `.github/workflows/ci.yml`, asserted present
// by the test below — and by hand as:
//     node scripts/run-gates.mjs --gates spec-bridge,wiki-freshness --path .
// See docs/skill-patterns.md §4, "Repo-STATE self-checks gate the PR".

// The repo's own gate steps are hand-maintained in ci.yml; this is the drift check that keeps
// them there. Removing the self-check above without this would have silently dropped
// spec-bridge enforcement on praxisflux entirely — CI had a wiki-freshness step but NO
// spec-bridge step (spec 057's must-fix finding).
test("run-gates: ci.yml runs the repo's own spec-bridge and wiki-freshness self-checks", () => {
  const ci = readFileSync(join(repo, ".github", "workflows", "ci.yml"), "utf8");
  for (const gate of ["spec-bridge", "wiki-freshness"]) {
    assert.ok(
      new RegExp(`run:\\s*node scripts/run-gates\\.mjs --gates ${gate} --path \\.`).test(ci),
      `ci.yml no longer runs the repo's own ${gate} self-check — spec 057 moved it here from ` +
      `node --test; without a CI step this repo has NO ${gate} enforcement at all`,
    );
  }
});

test("run-gates: course gate failure names the fix (missing index.html)", () => {
  const dir = mkdtempSync(join(tmpdir(), "run-gates-"));
  mkdirSync(join(dir, "docs", "course"), { recursive: true });
  const [r] = runGates(["course"], opts(dir));
  assert.equal(r.problems.length, 1);
  assert.match(r.problems[0], /no index\.html .* run build\.sh/);
});

// The shallow-clone catch applies only while the corpus still has legacy (verified_against)
// pins (spec 076 R2) — those are the only pins that need history at all. This fixture's
// corpus carries one legacy note so the scenario is still exercised.
test("run-gates: wiki-freshness on a shallow clone fails with the fetch-depth fix (legacy-pinned corpus)", () => {
  const src = mkdtempSync(join(tmpdir(), "run-gates-src-"));
  const git = (cwd, ...a) => execFileSync("git", [...a], { cwd, encoding: "utf8" }).trim();
  const gitQ = (cwd, ...a) => execFileSync("git", a, { cwd, stdio: "pipe" });
  gitQ(src, "init", "-q");
  mkdirSync(join(src, "docs", "wiki"), { recursive: true });
  writeFileSync(join(src, "docs", "wiki", "INDEX.md"), "# index\n");
  writeFileSync(join(src, "a.txt"), "one\n");
  gitQ(src, "add", "-A");
  gitQ(src, "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "one");
  const pin = git(src, "rev-parse", "HEAD");
  writeFileSync(join(src, "docs", "wiki", "alpha.md"),
    `---\nname: alpha\ndescription: d\nkind: component\nsources:\n  - a.txt\nverified_against: ${pin}\n---\n\n# alpha\n`);
  gitQ(src, "add", "-A");
  gitQ(src, "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "two");
  const dst = mkdtempSync(join(tmpdir(), "run-gates-shallow-"));
  gitQ(dst, "clone", "-q", "--depth", "1", `file://${src}`, "clone");
  const [r] = runGates(["wiki-freshness"], opts(join(dst, "clone")));
  assert.equal(r.problems.length, 1);
  assert.match(r.problems[0], /shallow clone.*fetch-depth: 0/);
});

// Spec 076 R2: a corpus with no legacy pins needs no history at all, so a shallow clone is
// never wiki-freshness's problem — blob pins resolve entirely from the working tree.
test("run-gates: wiki-freshness on a shallow clone of an all-blob-pinned corpus is unaffected", () => {
  const src = mkdtempSync(join(tmpdir(), "run-gates-src-blob-"));
  const git = (cwd, ...a) => execFileSync("git", [...a], { cwd, encoding: "utf8" }).trim();
  const gitQ = (cwd, ...a) => execFileSync("git", a, { cwd, stdio: "pipe" });
  gitQ(src, "init", "-q");
  mkdirSync(join(src, "docs", "wiki"), { recursive: true });
  writeFileSync(join(src, "docs", "wiki", "INDEX.md"), "# index\n");
  writeFileSync(join(src, "a.txt"), "one\n");
  gitQ(src, "add", "-A");
  gitQ(src, "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "one");
  const sha = git(src, "hash-object", "a.txt");
  writeFileSync(join(src, "docs", "wiki", "alpha.md"),
    `---\nname: alpha\ndescription: d\nkind: component\nsources:\n  - a.txt@${sha}\n---\n\n# alpha\n`);
  gitQ(src, "add", "-A");
  gitQ(src, "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "two");
  const dst = mkdtempSync(join(tmpdir(), "run-gates-shallow-blob-"));
  gitQ(dst, "clone", "-q", "--depth", "1", `file://${src}`, "clone");
  const [r] = runGates(["wiki-freshness"], opts(join(dst, "clone")));
  assert.deepEqual(r.problems, [], JSON.stringify(r.problems));
});

// Regression: gate execution used to run inside the CLI's usage-error try/catch, so an
// exception thrown WHILE a gate ran exited 2 "usage error" instead of 1 — misdirecting CI
// consumers that branch on the documented 0/1/2 contract (docs/consuming-gates.md). A
// broken-symlink wiki note makes wiki-freshness throw ENOENT mid-run: that must be a gate
// failure (exit 1) naming the gate, never usage (exit 2).
test("run-gates: an exception thrown while a gate runs exits 1 (gate failure), never 2", () => {
  const dir = mkdtempSync(join(tmpdir(), "run-gates-crash-"));
  mkdirSync(join(dir, "docs", "wiki"), { recursive: true });
  writeFileSync(join(dir, "docs", "wiki", "INDEX.md"), "# index\n");
  symlinkSync(join(dir, "no-such-target.md"), join(dir, "docs", "wiki", "broken.md"));
  const r = spawnSync(
    process.execPath,
    [join(repo, "scripts", "run-gates.mjs"), "--gates", "wiki-freshness", "--path", dir],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 1, `expected gate-failure exit 1, got ${r.status}\n${r.stdout}${r.stderr}`);
  assert.match(r.stdout, /\[wiki-freshness\] GATE FAILED/);
  assert.match(r.stdout, /gate "wiki-freshness" crashed while running: ENOENT/);
  assert.doesNotMatch(`${r.stdout}${r.stderr}`, /usage error/);
});

// The GATES map and action.yml's documented gate list are hand-maintained in parallel — this
// is the drift check tying them together, read from the real action.yml rather than a copy.
test("run-gates: GATES registry and action.yml agree on the gate names", () => {
  const action = readFileSync(join(repo, "action.yml"), "utf8");
  const doc = action.match(/Comma-separated gates to run: ([^.]+)\./);
  assert.ok(doc, "action.yml no longer documents the gate list in the gates input description");
  assert.deepEqual(Object.keys(GATES).sort(), doc[1].split(",").map((s) => s.trim()).sort());
});

// Regression: the run-as-CLI guard compared import.meta.url (symlink-resolved by Node)
// against argv[1] (as typed), so invoking the runner through a symlinked checkout
// (~/projects -> Claude/Code) ran zero gates and exited 0 — a silent pass. lib/cli.mjs
// realpaths both sides; the CLI must now behave identically through any invocation path.
test("run-gates: CLI fires through a symlinked checkout — no silent zero-gate pass", () => {
  const dir = mkdtempSync(join(tmpdir(), "run-gates-symlink-"));
  const link = join(dir, "praxisflux-link");
  symlinkSync(repo, link);
  const runner = (base) =>
    spawnSync(process.execPath, [join(base, "scripts", "run-gates.mjs"), "--gates", "bogus"], { encoding: "utf8" });
  for (const base of [link, repo]) {
    const r = runner(base);
    assert.equal(r.status, 2, `via ${base}: expected usage-error exit, got ${r.status}`);
    assert.match(r.stderr, /unknown gate "bogus"/);
  }
});

/* ── scope / mode / CI files (spec 075, TASK-0148) ─────────────────────── */

const RUNNER = join(repo, "scripts", "run-gates.mjs");
const cli = (args, env = {}) => spawnSync(process.execPath, [RUNNER, ...args], {
  encoding: "utf8",
  env: { ...process.env, GITHUB_STEP_SUMMARY: "", GITHUB_OUTPUT: "", ...env },
});

test("run-gates: invalid --scope, --mode, --fanout-max are usage errors (exit 2)", () => {
  assert.throws(() => validateOptions({ scope: "branch" }), /invalid --scope "branch"/);
  assert.throws(() => validateOptions({ mode: "warn" }), /invalid --mode "warn"/);
  assert.throws(() => validateOptions({ fanoutMax: "two" }), /invalid --fanout-max "two"/);
  assert.throws(() => validateOptions({ fanoutMax: "-1" }), /invalid --fanout-max/);
  assert.equal(validateOptions({}), 2);
  assert.equal(validateOptions({ scope: "pr", mode: "report", fanoutMax: "5" }), 5);
  for (const bad of [["--scope", "x"], ["--mode", "x"], ["--fanout-max", "1.5"]]) {
    const r = cli(["--gates", "course", "--path", repo, ...bad]);
    assert.equal(r.status, 2, `${bad}: ${r.stdout}${r.stderr}`);
    assert.match(r.stderr, /^usage error: invalid --/);
  }
});

const GIT_ID = ["-c", "user.email=t@t", "-c", "user.name=t"];
const g = (cwd, ...a) => execFileSync("git", [...GIT_ID, ...a], { cwd, encoding: "utf8" }).trim();
const wikiNote = (pin) =>
  `---\nname: alpha\ndescription: t\nkind: component\nsources:\n  - src/a.txt\nverified_against: ${pin}\n---\n\n# alpha\n`;

/** Branch `task` whose only stale note drifted on `base` (outside the PR window). */
function outsideStaleRepo() {
  const dir = mkdtempSync(join(tmpdir(), "run-gates-scope-"));
  g(dir, "init", "-q", "-b", "base");
  mkdirSync(join(dir, "src")); mkdirSync(join(dir, "docs", "wiki"), { recursive: true });
  writeFileSync(join(dir, "src", "a.txt"), "one\n");
  writeFileSync(join(dir, "docs", "wiki", "INDEX.md"), "# index\n- [alpha](alpha.md)\n");
  g(dir, "add", "."); g(dir, "commit", "-qm", "c1");
  writeFileSync(join(dir, "docs", "wiki", "alpha.md"), wikiNote(g(dir, "rev-parse", "HEAD")));
  g(dir, "add", "."); g(dir, "commit", "-qm", "note");
  g(dir, "checkout", "-q", "-b", "task");
  g(dir, "checkout", "-q", "base");
  writeFileSync(join(dir, "src", "a.txt"), "two\n");
  g(dir, "commit", "-qam", "base: edit a");
  g(dir, "checkout", "-q", "task");
  g(dir, "merge", "-q", "--no-ff", "-m", "merge base", "base");
  return dir;
}

test("run-gates: scope pr reaches wiki-freshness — outside-only drift passes under pr, fails under full", () => {
  const dir = outsideStaleRepo();
  const [full] = runGates(["wiki-freshness"], opts(dir, { scope: "full", base: "base", fanoutMax: 2 }));
  assert.equal(full.problems.length, 1, JSON.stringify(full));
  const [pr] = runGates(["wiki-freshness"], opts(dir, { scope: "pr", base: "base", fanoutMax: 2 }));
  assert.deepEqual(pr.problems, []);
  assert.ok(pr.warnings.some((w) => /inherited from base/.test(w)), JSON.stringify(pr.warnings));
  assert.deepEqual(pr.stale, ["docs/wiki/alpha.md"]);

  assert.equal(cli(["--gates", "wiki-freshness", "--path", dir, "--base", "base"]).status, 1);
  assert.equal(cli(["--gates", "wiki-freshness", "--path", dir, "--base", "base", "--scope", "pr"]).status, 0);
});

test("run-gates: report mode exits 0 on a failing gate and writes failed=true", () => {
  const dir = outsideStaleRepo();
  const out = join(dir, "gh-output"), sum = join(dir, "gh-summary");
  const r = cli(["--gates", "wiki-freshness", "--path", dir, "--base", "base", "--mode", "report"],
    { GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: sum });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /\[wiki-freshness\] GATE FAILED/);
  assert.equal(readFileSync(out, "utf8"), "stale-notes=docs/wiki/alpha.md\nfailed=true\n");
  assert.match(readFileSync(sum, "utf8"), /^## praxisflux gates \(report\)\n[\s\S]*❌ \*\*wiki-freshness\*\*[\s\S]*- docs\/wiki\/alpha\.md: STALE/);
});

test("run-gates: writeCiFiles — summary bullets and outputs; nothing written without env", () => {
  const dir = mkdtempSync(join(tmpdir(), "run-gates-ci-"));
  const out = join(dir, "out"), sum = join(dir, "sum");
  const results = [
    { gate: "spec-bridge", problems: [], warnings: ["w1"], ok: "ok" },
    { gate: "wiki-freshness", problems: [], warnings: [], stale: [], ok: "ok" },
  ];
  writeCiFiles(results, "enforce", {});
  writeCiFiles(results, "enforce", { GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: sum });
  assert.equal(readFileSync(out, "utf8"), "stale-notes=\nfailed=false\n");
  const md = readFileSync(sum, "utf8");
  assert.match(md, /^## praxisflux gates \(enforce\)/);
  assert.match(md, /✅ \*\*spec-bridge\*\*\n\n- warn: w1/);
  assert.match(md, /✅ \*\*wiki-freshness\*\*/);
  writeCiFiles([{ gate: "course", problems: ["p1"], warnings: [], ok: "" }], "report", { GITHUB_OUTPUT: out });
  assert.match(readFileSync(out, "utf8"), /failed=false\nstale-notes=\nfailed=true\n$/);
});
