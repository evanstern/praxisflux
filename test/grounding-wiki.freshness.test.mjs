// grounding-wiki.freshness.test.mjs — the freshness gate against a throwaway git repo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { removeFixtureDir } from "./fixture-teardown.mjs";
import { validateFreshness, parseSourcesBlock, noteSources, classifyNote, planFreshness } from "../grounding-wiki/gates/freshness.mjs";
import { repin } from "../grounding-wiki/scripts/repin.mjs";

const GIT_ID = ["-c", "user.email=test@test", "-c", "user.name=test"];
function git(cwd, ...args) {
  return execFileSync("git", [...GIT_ID, ...args], { cwd, encoding: "utf8" }).trim();
}

function note({ name, pin, sources, extra = "" }) {
  const src = sources.map((s) => `  - ${s}`).join("\n");
  return `---\nname: ${name}\ndescription: test note\nkind: component\nsources:\n${src}\nverified_against: ${pin}\n---\n\n# ${name}\n\nBody.\n${extra}\n`;
}

function makeRepo() {
  const repo = mkdtempSync(join(tmpdir(), "gw-test-"));
  git(repo, "init", "-q");
  mkdirSync(join(repo, "src"), { recursive: true });
  writeFileSync(join(repo, "src", "a.txt"), "one\n");
  writeFileSync(join(repo, "src", "b.txt"), "stable\n");
  git(repo, "add", ".");
  git(repo, "commit", "-qm", "c1");
  mkdirSync(join(repo, "docs", "wiki"), { recursive: true });
  writeFileSync(join(repo, "docs", "wiki", "INDEX.md"), "# index\n- [alpha](alpha.md)\n");
  return repo;
}

test("fresh corpus passes; broken wikilinks only warn", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"),
    note({ name: "alpha", pin, sources: ["src/a.txt"], extra: "See [[missing]].\n" }));

  const r = validateFreshness(repo, "docs/wiki");
  assert.equal(r.fails.length, 0, JSON.stringify(r.fails));
  assert.equal(r.checked, 1);
  assert.ok(r.warns.some((w) => w.includes("[[missing]]")), "broken link should warn");
});

test("a note goes stale when its sources change after the pin", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"),
    note({ name: "alpha", pin, sources: ["src/a.txt"] }));
  writeFileSync(join(repo, "docs", "wiki", "beta.md"),
    note({ name: "beta", pin, sources: ["src/b.txt"] }));

  writeFileSync(join(repo, "src", "a.txt"), "two\n");
  git(repo, "add", ".");
  git(repo, "commit", "-qm", "c2");

  const r = validateFreshness(repo, "docs/wiki");
  assert.equal(r.fails.length, 1, JSON.stringify(r.fails));
  assert.ok(r.fails[0].includes("alpha.md") && r.fails[0].includes("STALE"));
});

test("missing pin, unknown pin, and missing INDEX are failures", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"),
    "---\nname: alpha\ndescription: d\nkind: component\n---\n\n# alpha\n");
  writeFileSync(join(repo, "docs", "wiki", "beta.md"),
    note({ name: "beta", pin: "0000000000000000000000000000000000000000", sources: ["src/a.txt"] }));

  const r = validateFreshness(repo, "docs/wiki");
  assert.ok(r.fails.some((f) => f.includes("alpha.md") && f.includes("no verified_against")));
  assert.ok(r.fails.some((f) => f.includes("beta.md") && f.includes("not a known commit")));

  const r2 = validateFreshness(repo, "docs/nowhere");
  assert.ok(r2.fails.some((f) => f.includes("not a corpus")));
});

/* ── gate holes: missing sources + inline-array sources (TASK-59) ─────── */

test("a source path missing from the working tree is a blocking finding naming note + path", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"),
    note({ name: "alpha", pin, sources: ["src/a.txt", "no-such-file.txt"] }));

  const r = validateFreshness(repo, "docs/wiki");
  assert.equal(r.fails.length, 1, JSON.stringify(r.fails));
  assert.ok(r.fails[0].includes("alpha.md") && r.fails[0].includes("no-such-file.txt"),
    "the finding names the note and the missing path");

  // plan refuses to plan over it — the same hole surfaced as a problem, not a re-pin
  const { entries, problems } = planFreshness(repo, "docs/wiki");
  assert.deepEqual(entries, []);
  assert.ok(problems.some((p) => p.includes("alpha.md") && p.includes("no-such-file.txt")),
    JSON.stringify(problems));
});

test("a source renamed/deleted after the pin blocks until the note's sources are fixed", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"),
    note({ name: "alpha", pin, sources: ["src/a.txt"] }));
  git(repo, "mv", "src/a.txt", "src/renamed.txt");
  git(repo, "commit", "-qm", "rename a.txt");

  const r = validateFreshness(repo, "docs/wiki");
  assert.ok(r.fails.some((f) => f.includes("alpha.md") && f.includes("src/a.txt") && f.includes("missing")),
    JSON.stringify(r.fails));

  // correcting the note's sources (and re-verifying) is the named fix
  const head = git(repo, "rev-parse", "HEAD");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"),
    note({ name: "alpha", pin: head, sources: ["src/renamed.txt"] }));
  assert.deepEqual(validateFreshness(repo, "docs/wiki").fails, []);
});

test("inline-array sources: [a, b] staleness-check exactly like block lists", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  const inlineNote = (p) =>
    `---\nname: alpha\ndescription: test note\nkind: component\nsources: [src/a.txt, src/b.txt]\nverified_against: ${p}\n---\n\n# alpha\n\nBody.\n`;
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"), inlineNote(pin));

  const fresh = validateFreshness(repo, "docs/wiki");
  assert.deepEqual(fresh.fails, [], JSON.stringify(fresh.fails));
  assert.ok(!fresh.warns.some((w) => w.includes("no sources listed")),
    "inline sources are seen — no 'no sources' warn");

  writeFileSync(join(repo, "src", "a.txt"), "two\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "c2");
  const stale = validateFreshness(repo, "docs/wiki");
  assert.equal(stale.fails.length, 1, JSON.stringify(stale.fails));
  assert.ok(stale.fails[0].includes("alpha.md") && stale.fails[0].includes("STALE"));

  // plan sees inline sources too
  const { entries } = planFreshness(repo, "docs/wiki");
  assert.equal(entries.length, 1);
  assert.deepEqual(entries[0].files.map((f) => f.path), ["src/a.txt"]);
});

test("noteSources: inline arrays via parseFrontmatter, block lists via parseSourcesBlock", () => {
  assert.deepEqual(noteSources("---\nname: x\nsources: [a/b.go, c d.go]\n---\nbody"), ["a/b.go", "c d.go"]);
  assert.deepEqual(noteSources("---\nname: x\nsources:\n  - a/b.go\n---\nbody"), ["a/b.go"]);
  assert.deepEqual(noteSources("---\nname: x\nsources: []\n---\nbody"), []);
});

test("parseSourcesBlock reads YAML block lists and stops at the next key", () => {
  const text = "---\nname: x\nsources:\n  - a/b.go\n  - c d.go\nverified_against: abc\n---\nbody";
  assert.deepEqual(parseSourcesBlock(text), ["a/b.go", "c d.go"]);
  assert.deepEqual(parseSourcesBlock("---\nname: x\n---\nbody"), []);
});

/* ── plan: computed re-pins vs review work (TASK-21) ──────────── */

test("classifyNote: only pure version-stamp diffs against version-free notes are RE-PIN", () => {
  const stamps = ['  "version": "0.6.4",', "version: 0.1.2", "        npx --yes @praxisflux/gates@0.6.4 \\"];
  assert.equal(classifyNote(stamps, "# note\n\nProse without numbers.\n").cls, "REPIN");
  // note quotes a version (even in backticks — raw body scan, deliberately)
  assert.equal(classifyNote(stamps, "Marketplace version at this commit: `0.6.3`.").cls, "REVIEW");
  // any non-stamp changed line
  assert.equal(classifyNote(["const x = 1;", 'version: 1.2.3'], "prose").cls, "REVIEW");
  // unreadable diff defaults to REVIEW — the planner never claims what it can't prove
  assert.equal(classifyNote([], "prose").cls, "REVIEW");
});

test("plan: stamp-only staleness plans a re-pin; running it leaves the gate green", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  writeFileSync(join(repo, "plugin.json"), '{ "name": "x", "version": "0.1.0" }\n');
  git(repo, "add", "."); git(repo, "commit", "-qm", "add plugin.json");
  const pin = git(repo, "rev-parse", "HEAD");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"),
    note({ name: "alpha", pin, sources: ["plugin.json"] }));
  writeFileSync(join(repo, "plugin.json"), '{ "name": "x", "version": "0.2.0" }\n');
  git(repo, "add", "."); git(repo, "commit", "-qm", "bump");

  const { head, entries, problems } = planFreshness(repo, "docs/wiki");
  assert.deepEqual(problems, []);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].cls, "REPIN", entries[0].reason);
  assert.equal(entries[0].commits, 1);
  assert.deepEqual(entries[0].files.map((f) => f.path), ["plugin.json"]);

  const old = repin(entries[0].absPath, head); // the emitted edit, run verbatim
  assert.equal(old, pin);
  assert.equal(validateFreshness(repo, "docs/wiki").fails.length, 0, "gate must be green after the planned re-pin");
  assert.deepEqual(planFreshness(repo, "docs/wiki").entries, [], "re-plan must be empty (idempotent)");
});

test("plan: code diffs and version-quoting notes are NEEDS-REVIEW with a work order", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"),
    note({ name: "alpha", pin, sources: ["src/a.txt"] }));
  writeFileSync(join(repo, "src", "a.txt"), "two\n"); // a real content change
  git(repo, "add", "."); git(repo, "commit", "-qm", "content change");

  const { entries } = planFreshness(repo, "docs/wiki");
  assert.equal(entries.length, 1);
  assert.equal(entries[0].cls, "REVIEW");
  assert.match(entries[0].reason, /beyond version stamps/);
  assert.deepEqual(entries[0].files, [{ path: "src/a.txt", plus: 1, minus: 1 }]);
});

test("plan: a fresh corpus plans nothing; structural problems surface instead of being planned over", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"),
    note({ name: "alpha", pin, sources: ["src/a.txt"] }));
  assert.deepEqual(planFreshness(repo, "docs/wiki").entries, []);

  writeFileSync(join(repo, "docs", "wiki", "beta.md"),
    note({ name: "beta", pin: "0000000000000000000000000000000000000000", sources: ["src/a.txt"] }));
  const { problems } = planFreshness(repo, "docs/wiki");
  assert.ok(problems.some((p) => p.includes("beta.md") && p.includes("not a known commit")));
});

test("repin: refuses short hashes, missing notes, and pinless files", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  const notePath = join(repo, "docs", "wiki", "alpha.md");
  writeFileSync(notePath, note({ name: "alpha", pin, sources: ["src/a.txt"] }));
  assert.throws(() => repin(notePath, "abc123"), /full 40-char/);
  assert.throws(() => repin(join(repo, "nope.md"), pin), /no such note/);
  writeFileSync(join(repo, "docs", "wiki", "raw.md"), "no frontmatter");
  assert.throws(() => repin(join(repo, "docs", "wiki", "raw.md"), pin), /no verified_against/);
});

/* ── repin: commit-existence probe (TASK-68) ──────────────────── */

test("repin: refuses a well-formed hash naming no commit; note left byte-identical", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  const notePath = join(repo, "docs", "wiki", "alpha.md");
  writeFileSync(notePath, note({ name: "alpha", pin, sources: ["src/a.txt"] }));
  const before = readFileSync(notePath, "utf8");

  const ghost = "deadbeef".repeat(5); // format-valid, names no commit
  assert.throws(() => repin(notePath, ghost), new RegExp(ghost), "error must carry the hash");
  assert.equal(readFileSync(notePath, "utf8"), before, "refusal must leave the note byte-identical");

  // a real commit still repins: probe blocks ghosts, not the loop
  writeFileSync(join(repo, "src", "a.txt"), "two\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "c2");
  const head = git(repo, "rev-parse", "HEAD");
  assert.equal(repin(notePath, head), pin);
  assert.match(readFileSync(notePath, "utf8"), new RegExp(`verified_against: ${head}`));
});

test("repin: refuses a note that sits outside any git repo", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "gw-norepo-"));
  t.after(() => removeFixtureDir(dir));
  const notePath = join(dir, "alpha.md");
  writeFileSync(notePath, note({ name: "alpha", pin: "f".repeat(40), sources: ["src/a.txt"] }));
  const before = readFileSync(notePath, "utf8");

  assert.throws(() => repin(notePath, "a".repeat(40)), /not inside a git repo/);
  assert.equal(readFileSync(notePath, "utf8"), before, "refusal must leave the note byte-identical");
});

/* ── scope: pr, fan-out, stale list (spec 075, TASK-0148) ─────────────── */

/** A repo on branch `base` with one fresh note (alpha → src/a.txt), then a `task` branch. */
function prRepo(t) {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  git(repo, "checkout", "-q", "-b", "base");
  const pin = git(repo, "rev-parse", "HEAD");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"), note({ name: "alpha", pin, sources: ["src/a.txt"] }));
  git(repo, "add", "."); git(repo, "commit", "-qm", "base: note");
  git(repo, "checkout", "-q", "-b", "task");
  return { repo, pin };
}
const edit = (repo, file, body, msg) => {
  writeFileSync(join(repo, file), body);
  git(repo, "add", "."); git(repo, "commit", "-qm", msg);
};
const PR = { scope: "pr", base: "base" };

test("scope pr: drift from this branch (inside) fails", (t) => {
  const { repo } = prRepo(t);
  edit(repo, "src/a.txt", "two\n", "task: edit a");
  const r = validateFreshness(repo, "docs/wiki", PR);
  assert.equal(r.fails.length, 1, JSON.stringify(r.fails));
  assert.match(r.fails[0], /alpha\.md: STALE — /);
  assert.deepEqual(r.stale, ["docs/wiki/alpha.md"]);
});

test("scope pr: drift inherited from base (outside) warns and passes; full scope still fails", (t) => {
  const { repo } = prRepo(t);
  git(repo, "checkout", "-q", "base");
  edit(repo, "src/a.txt", "two\n", "base: edit a");
  git(repo, "checkout", "-q", "task");
  git(repo, "merge", "-q", "--no-ff", "-m", "merge base", "base");

  const r = validateFreshness(repo, "docs/wiki", PR);
  assert.deepEqual(r.fails, []);
  assert.ok(r.warns.some((w) => /^docs\/wiki\/alpha\.md: STALE \(inherited from base, not this PR\) — sources changed since/.test(w)),
    JSON.stringify(r.warns));
  assert.deepEqual(r.stale, ["docs/wiki/alpha.md"]);

  const full = validateFreshness(repo, "docs/wiki", { scope: "full", base: "base" });
  assert.equal(full.fails.length, 1, JSON.stringify(full.fails));
  assert.deepEqual(full.stale, ["docs/wiki/alpha.md"]);
});

test("scope pr: a pin-only PR passes", (t) => {
  const { repo } = prRepo(t);
  const head = git(repo, "rev-parse", "HEAD");
  edit(repo, "docs/wiki/alpha.md", note({ name: "alpha", pin: head, sources: ["src/a.txt"] }), "task: re-pin");
  const r = validateFreshness(repo, "docs/wiki", PR);
  assert.deepEqual(r.fails, []);
  assert.deepEqual(r.stale, []);
});

test("scope pr: re-pinned own drift while base moved passes, with an outside warning", (t) => {
  const { repo } = prRepo(t);
  edit(repo, "src/a.txt", "two\n", "task: edit a");
  const head = git(repo, "rev-parse", "HEAD");
  edit(repo, "docs/wiki/alpha.md", note({ name: "alpha", pin: head, sources: ["src/a.txt", "src/b.txt"] }), "task: re-pin");
  git(repo, "checkout", "-q", "base");
  edit(repo, "src/b.txt", "base change\n", "base: edit b");
  git(repo, "checkout", "-q", "task");
  git(repo, "merge", "-q", "--no-ff", "-m", "merge base", "base");

  const r = validateFreshness(repo, "docs/wiki", PR);
  assert.deepEqual(r.fails, [], JSON.stringify(r.fails));
  assert.ok(r.warns.some((w) => w.includes("alpha.md: STALE (inherited from base")), JSON.stringify(r.warns));
});

test("scope pr: an unresolvable base fails closed", (t) => {
  const { repo } = prRepo(t);
  git(repo, "checkout", "-q", "base");
  edit(repo, "src/a.txt", "two\n", "base: edit a");
  git(repo, "checkout", "-q", "task");
  git(repo, "merge", "-q", "--no-ff", "-m", "merge base", "base");

  const r = validateFreshness(repo, "docs/wiki", { scope: "pr", base: "origin/nope" });
  assert.equal(r.fails.length, 2, JSON.stringify(r.fails));
  assert.match(r.fails[0], /alpha\.md: STALE — /);
  assert.equal(r.fails[1], "wiki-freshness scope=pr: base ref origin/nope does not resolve — cannot prove drift is inherited; fetch the base branch (actions/checkout fetch-depth: 0)");
});

test("fan-out: a source in more than fanoutMax notes warns (default 2); fanout_exempt is not counted", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  for (const n of ["a1", "a2", "a3"])
    writeFileSync(join(repo, "docs", "wiki", `${n}.md`), note({ name: n, pin, sources: ["src/a.txt"] }));
  const fan = (r) => r.warns.filter((w) => w.startsWith("source src/a.txt"));

  const r = validateFreshness(repo, "docs/wiki");
  assert.deepEqual(r.fails, []);
  assert.deepEqual(fan(r), ["source src/a.txt is listed in 3 notes (max 2): a1.md, a2.md, a3.md — narrow sources to one owning note, or add fanout_exempt: <reason> (decision D29)"]);
  assert.deepEqual(fan(validateFreshness(repo, "docs/wiki", { fanoutMax: 3 })), []);
  assert.equal(fan(validateFreshness(repo, "docs/wiki", { scope: "pr", base: "HEAD" })).length, 1, "fan-out runs under pr scope too");

  writeFileSync(join(repo, "docs", "wiki", "a3.md"),
    note({ name: "a3", pin, sources: ["src/a.txt"] }).replace("kind: component\n", "kind: component\nfanout_exempt: shared index\n"));
  assert.deepEqual(fan(validateFreshness(repo, "docs/wiki")), []);
});

/* ── plan over uncommitted blob-pinned sources (TASK-0164, spec 080) ─── */

/** makeRepo plus one note blob-pinning the committed src/a.txt. */
function blobRepo(t) {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const sha = git(repo, "rev-parse", "HEAD:src/a.txt");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"),
    `---\nname: alpha\ndescription: test note\nkind: component\nsources:\n  - src/a.txt@${sha}\n---\n\n# alpha\n\nBody.\n`);
  return repo;
}

test("plan: a blob-pinned source with uncommitted changes is planned, not a crash", (t) => {
  const repo = blobRepo(t);
  writeFileSync(join(repo, "src", "a.txt"), "two\n"); // never added, never committed
  const { entries, problems } = planFreshness(repo, "docs/wiki");
  assert.deepEqual(problems, []);
  assert.equal(entries.length, 1);
});

test("plan: an uncommitted change plans the same files and class as the committed change", (t) => {
  const repo = blobRepo(t);
  writeFileSync(join(repo, "src", "a.txt"), "two\nthree\n");
  const uncommitted = planFreshness(repo, "docs/wiki").entries[0];
  git(repo, "add", "src"); git(repo, "commit", "-qm", "c2");
  const committed = planFreshness(repo, "docs/wiki").entries[0];
  assert.deepEqual(uncommitted.files, [{ path: "src/a.txt", plus: 2, minus: 1 }]);
  assert.deepEqual(uncommitted.files, committed.files);
  assert.equal(uncommitted.cls, committed.cls);
  assert.equal(uncommitted.reason, committed.reason);
});

test("plan: stays read-only over uncommitted sources (no new object, index untouched)", (t) => {
  const repo = blobRepo(t);
  writeFileSync(join(repo, "src", "a.txt"), "two\n");
  const objects = git(repo, "count-objects", "-v");
  const index = readFileSync(join(repo, ".git", "index"));
  planFreshness(repo, "docs/wiki");
  assert.equal(git(repo, "count-objects", "-v"), objects);
  assert.deepEqual(readFileSync(join(repo, ".git", "index")), index);
});
