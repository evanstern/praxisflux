// grounding-wiki.pins.test.mjs — blob-content pins (spec 076, T001): a note pins each
// source's content hash instead of a commit, so freshness survives a squash merge and a
// shallow clone. Real-git fixtures throughout, per R11 — the module is git plumbing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { removeFixtureDir } from "./fixture-teardown.mjs";
import { validateFreshness, noteSources } from "../grounding-wiki/gates/freshness.mjs";
import { parsePinnedSource, classifyPins, notePins, currentSha, shaAt, blobReachable } from "../grounding-wiki/gates/pins.mjs";

const GIT_ID = ["-c", "user.email=test@test", "-c", "user.name=test"];
function git(cwd, ...args) {
  return execFileSync("git", [...GIT_ID, ...args], { cwd, encoding: "utf8" }).trim();
}

/** A blob-pinned note: `sources:` entries carry `@<sha>`, no verified_against. */
function blobNote({ name, pins, extra = "" }) {
  const src = pins.map(({ path, sha }) => `  - ${path}@${sha}`).join("\n");
  return `---\nname: ${name}\ndescription: test note\nkind: component\nsources:\n${src}\n---\n\n# ${name}\n\nBody.\n${extra}\n`;
}

function makeRepo() {
  const repo = mkdtempSync(join(tmpdir(), "gw-pins-"));
  git(repo, "init", "-q", "-b", "main");
  mkdirSync(join(repo, "src"), { recursive: true });
  writeFileSync(join(repo, "src", "a.txt"), "one\n");
  git(repo, "add", ".");
  git(repo, "commit", "-qm", "c1");
  mkdirSync(join(repo, "docs", "wiki"), { recursive: true });
  writeFileSync(join(repo, "docs", "wiki", "INDEX.md"), "# index\n");
  return repo;
}

test("pins: parsePinnedSource splits on the last @ only when the suffix is a 40-hex sha", () => {
  const sha = "a".repeat(40);
  assert.deepEqual(parsePinnedSource(`src/a.txt@${sha}`), { path: "src/a.txt", sha });
  assert.deepEqual(parsePinnedSource("src/a.txt"), { path: "src/a.txt", sha: null });
  assert.deepEqual(parsePinnedSource("src/a.txt@notasha"), { path: "src/a.txt@notasha", sha: null });
  const weird = `weird@path@${sha}`;
  assert.deepEqual(parsePinnedSource(weird), { path: "weird@path", sha });
});

test("pins: classifyPins/notePins tell blob, legacy, mixed and none apart", () => {
  const sha = "a".repeat(40);
  assert.equal(classifyPins([`a@${sha}`, `b@${sha}`]).kind, "blob");
  assert.equal(classifyPins(["a", "b"]).kind, "legacy");
  assert.equal(classifyPins([`a@${sha}`, "b"]).kind, "mixed");
  assert.equal(classifyPins([]).kind, "none");
  assert.deepEqual(notePins([`a@${sha}`]), [{ path: "a", sha }]);
  assert.equal(notePins(["a"]), null);
});

test("blob-pinned note: fresh when the pin matches current content", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const sha = currentSha(repo, "src/a.txt");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"), blobNote({ name: "alpha", pins: [{ path: "src/a.txt", sha }] }));

  const r = validateFreshness(repo, "docs/wiki");
  assert.deepEqual(r.fails, [], JSON.stringify(r.fails));
  assert.deepEqual(r.stale, []);
  assert.deepEqual(r.warns, [], "no legacy warning for an all-blob corpus");
});

test("blob-pinned note: stale when content changes, with no commit/history read required", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const sha = currentSha(repo, "src/a.txt");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"), blobNote({ name: "alpha", pins: [{ path: "src/a.txt", sha }] }));

  writeFileSync(join(repo, "src", "a.txt"), "two\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "c2");

  const r = validateFreshness(repo, "docs/wiki");
  assert.equal(r.fails.length, 1, JSON.stringify(r.fails));
  assert.match(r.fails[0], /alpha\.md: STALE/);
  assert.deepEqual(r.stale, ["docs/wiki/alpha.md"]);
});

test("blob-pinned note: survives a squash merge whose branch commits are deleted", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const sha = currentSha(repo, "src/a.txt");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"), blobNote({ name: "alpha", pins: [{ path: "src/a.txt", sha }] }));
  git(repo, "add", "."); git(repo, "commit", "-qm", "add note");

  // Simulate a branch with intermediate commits, squashed into one, then the branch deleted:
  // just orphan the intermediate commit by resetting history. The pinned blob sha is
  // recomputed from the working tree every time — it has no history to lose.
  git(repo, "checkout", "-q", "-b", "feature");
  writeFileSync(join(repo, "src", "a.txt"), "one\nchanged mid-branch\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "intermediate work");
  writeFileSync(join(repo, "src", "a.txt"), "one\n"); // revert back to the pinned content
  git(repo, "add", "."); git(repo, "commit", "-qm", "revert to original content");
  // Squash: rewrite history to a single commit with the SAME final tree, discarding the
  // intermediate commit object entirely (the orphaning a real squash merge performs).
  const tree = git(repo, "write-tree");
  const squashed = git(repo, "commit-tree", tree, "-p", git(repo, "rev-parse", "main"), "-m", "squash: feature");
  git(repo, "checkout", "-q", "main");
  git(repo, "reset", "-q", "--hard", squashed);
  git(repo, "branch", "-D", "feature");
  git(repo, "reflog", "expire", "--expire=now", "--all");
  git(repo, "gc", "-q", "--prune=now");

  const r = validateFreshness(repo, "docs/wiki");
  assert.deepEqual(r.fails, [], JSON.stringify(r.fails));
  assert.deepEqual(r.stale, []);
});

test("blob-pinned note: passes in a shallow clone (no history needed)", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const sha = currentSha(repo, "src/a.txt");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"), blobNote({ name: "alpha", pins: [{ path: "src/a.txt", sha }] }));
  git(repo, "add", "."); git(repo, "commit", "-qm", "add note");
  git(repo, "commit", "--allow-empty", "-qm", "second commit"); // depth 1 must truncate something

  const clone = mkdtempSync(join(tmpdir(), "gw-pins-clone-"));
  t.after(() => removeFixtureDir(clone));
  execFileSync("git", ["clone", "-q", "--depth", "1", `file://${repo}`, clone]);

  const r = validateFreshness(clone, "docs/wiki");
  assert.deepEqual(r.fails, [], JSON.stringify(r.fails));
});

test("blob-pinned dir source: stale on an added file and on a removed file", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  mkdirSync(join(repo, "src", "dir1"), { recursive: true });
  writeFileSync(join(repo, "src", "dir1", "f1.txt"), "f1\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "add dir1");
  const sha = currentSha(repo, "src/dir1");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"), blobNote({ name: "alpha", pins: [{ path: "src/dir1", sha }] }));

  // fresh initially
  assert.deepEqual(validateFreshness(repo, "docs/wiki").fails, []);

  // added file -> stale
  writeFileSync(join(repo, "src", "dir1", "f2.txt"), "f2\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "add f2");
  let r = validateFreshness(repo, "docs/wiki");
  assert.equal(r.fails.length, 1, JSON.stringify(r.fails));
  assert.match(r.fails[0], /alpha\.md: STALE/);

  // re-pin, then remove a file -> stale again
  const sha2 = currentSha(repo, "src/dir1");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"), blobNote({ name: "alpha", pins: [{ path: "src/dir1", sha: sha2 }] }));
  assert.deepEqual(validateFreshness(repo, "docs/wiki").fails, []);

  unlinkSync(join(repo, "src", "dir1", "f1.txt"));
  git(repo, "add", "."); git(repo, "commit", "-qm", "remove f1");
  r = validateFreshness(repo, "docs/wiki");
  assert.equal(r.fails.length, 1, JSON.stringify(r.fails));
  assert.match(r.fails[0], /alpha\.md: STALE/);
});

test("legacy note still checked as before; the gate adds one migration warning per corpus", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"),
    `---\nname: alpha\ndescription: d\nkind: component\nsources:\n  - src/a.txt\nverified_against: ${pin}\n---\n\n# alpha\n`);
  writeFileSync(join(repo, "docs", "wiki", "beta.md"),
    `---\nname: beta\ndescription: d\nkind: component\nsources:\n  - src/a.txt\nverified_against: ${pin}\n---\n\n# beta\n`);

  const r = validateFreshness(repo, "docs/wiki");
  assert.deepEqual(r.fails, [], JSON.stringify(r.fails));
  // one warning naming the corpus's legacy note count, not one per note
  const legacyWarns = r.warns.filter((w) => w.includes("legacy commit pins"));
  assert.equal(legacyWarns.length, 1, JSON.stringify(r.warns));
  assert.equal(legacyWarns[0], "2 notes use legacy commit pins — run grounding-wiki/scripts/migrate-pins.mjs before the first squash merge");
});

test("a note mixing blob pins and legacy bare paths fails as malformed", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const sha = currentSha(repo, "src/a.txt");
  writeFileSync(join(repo, "src", "b.txt"), "stable\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "add b");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"),
    `---\nname: alpha\ndescription: d\nkind: component\nsources:\n  - src/a.txt@${sha}\n  - src/b.txt\n---\n\n# alpha\n`);

  const r = validateFreshness(repo, "docs/wiki");
  assert.equal(r.fails.length, 1, JSON.stringify(r.fails));
  assert.match(r.fails[0], /alpha\.md: sources mix blob pins.*malformed/);
});

test("noteSources strips the @sha suffix from blob-pinned entries", () => {
  const sha = "a".repeat(40);
  assert.deepEqual(noteSources(`---\nname: x\nsources:\n  - src/a.txt@${sha}\n---\nbody`), ["src/a.txt"]);
  assert.deepEqual(noteSources(`---\nname: x\nsources: [src/a.txt@${sha}, src/b.txt]\n---\nbody`), ["src/a.txt", "src/b.txt"]);
});

test("pins: shaAt a commit matches currentSha for an unchanged file and dir", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  mkdirSync(join(repo, "src", "dir1"), { recursive: true });
  writeFileSync(join(repo, "src", "dir1", "f1.txt"), "f1\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "add dir1");
  const head = git(repo, "rev-parse", "HEAD");

  assert.equal(shaAt(repo, head, "src/a.txt"), currentSha(repo, "src/a.txt"));
  assert.equal(shaAt(repo, head, "src/dir1"), currentSha(repo, "src/dir1"));
  assert.throws(() => shaAt(repo, head, "src/nope.txt"));
});

test("pins: blobReachable is true for an object in the store, false for a well-formed ghost sha", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const sha = currentSha(repo, "src/a.txt");
  assert.equal(blobReachable(repo, sha), true);
  assert.equal(blobReachable(repo, "d".repeat(40)), false);
});
