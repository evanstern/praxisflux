// grounding-wiki.migrate-pins.test.mjs — spec 076 T004: migrate-pins.mjs converts legacy
// (verified_against) notes to blob pins by reading each source's content sha AT the pin.
// Real-git fixtures, per R11.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import { removeFixtureDir } from "./fixture-teardown.mjs";
import { migratePins } from "../grounding-wiki/scripts/migrate-pins.mjs";
import { validateFreshness } from "../grounding-wiki/gates/freshness.mjs";

const GIT_ID = ["-c", "user.email=test@test", "-c", "user.name=test"];
function git(cwd, ...args) {
  return execFileSync("git", [...GIT_ID, ...args], { cwd, encoding: "utf8" }).trim();
}

function makeRepo() {
  const repo = mkdtempSync(join(tmpdir(), "gw-migrate-"));
  git(repo, "init", "-q");
  mkdirSync(join(repo, "src"), { recursive: true });
  mkdirSync(join(repo, "docs", "wiki"), { recursive: true });
  writeFileSync(join(repo, "src", "a.txt"), "one\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "c1");
  writeFileSync(join(repo, "docs", "wiki", "INDEX.md"), "# index\n");
  return repo;
}

function legacyNote({ name, pin, sources }) {
  const src = sources.map((s) => `  - ${s}`).join("\n");
  return `---\nname: ${name}\ndescription: d\nkind: component\nsources:\n${src}\nverified_against: ${pin}\n---\n\n# ${name}\n`;
}

test("migratePins: a fresh note migrates to a blob pin that stays fresh", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  const path = join(repo, "docs", "wiki", "alpha.md");
  writeFileSync(path, legacyNote({ name: "alpha", pin, sources: ["src/a.txt"] }));

  const r = migratePins(repo, "docs/wiki");
  assert.deepEqual(r.migrated, ["alpha.md"]);
  assert.deepEqual(r.reported, []);
  const text = readFileSync(path, "utf8");
  assert.doesNotMatch(text, /verified_against/);
  assert.match(text, new RegExp(`src/a\\.txt@[0-9a-f]{40}`));
  assert.deepEqual(validateFreshness(repo, "docs/wiki").fails, []);
});

test("migratePins: a note already stale before migration stays stale after", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  const path = join(repo, "docs", "wiki", "alpha.md");
  writeFileSync(path, legacyNote({ name: "alpha", pin, sources: ["src/a.txt"] }));

  writeFileSync(join(repo, "src", "a.txt"), "two\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "c2"); // stale: content moved past the pin

  const r = migratePins(repo, "docs/wiki");
  assert.deepEqual(r.migrated, ["alpha.md"]);
  // migrated pin names the content AT the old pin (c1's "one\n"), which is no longer current
  const stale = validateFreshness(repo, "docs/wiki");
  assert.equal(stale.fails.length, 1, JSON.stringify(stale.fails));
  assert.match(stale.fails[0], /alpha\.md: STALE/);
});

test("migratePins: an orphaned pin (not a known commit) is left byte-identical and reported", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const path = join(repo, "docs", "wiki", "alpha.md");
  const before = legacyNote({ name: "alpha", pin: "d".repeat(40), sources: ["src/a.txt"] });
  writeFileSync(path, before);

  const r = migratePins(repo, "docs/wiki");
  assert.deepEqual(r.migrated, []);
  assert.equal(r.reported.length, 1);
  assert.equal(r.reported[0].file, "alpha.md");
  assert.match(r.reported[0].reason, /not a known commit/);
  assert.equal(readFileSync(path, "utf8"), before, "untouched note must stay byte-identical");
});

test("migratePins: a source absent at the pin is left byte-identical and reported", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD"); // src/b.txt doesn't exist yet at this commit
  writeFileSync(join(repo, "src", "b.txt"), "b\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "add b");
  const path = join(repo, "docs", "wiki", "alpha.md");
  const before = legacyNote({ name: "alpha", pin, sources: ["src/b.txt"] });
  writeFileSync(path, before);

  const r = migratePins(repo, "docs/wiki");
  assert.deepEqual(r.migrated, []);
  assert.equal(r.reported.length, 1);
  assert.match(r.reported[0].reason, /src\/b\.txt absent at pin/);
  assert.equal(readFileSync(path, "utf8"), before);
});

test("migratePins: rerun on an already-migrated corpus is a no-op", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  const path = join(repo, "docs", "wiki", "alpha.md");
  writeFileSync(path, legacyNote({ name: "alpha", pin, sources: ["src/a.txt"] }));

  migratePins(repo, "docs/wiki");
  const after1 = readFileSync(path, "utf8");
  const r2 = migratePins(repo, "docs/wiki");
  assert.deepEqual(r2.migrated, [], "already blob-pinned — nothing left to migrate");
  assert.equal(readFileSync(path, "utf8"), after1, "rerun must not touch an already-migrated note");
});

test("migratePins: dryRun (--check path) writes nothing", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  const path = join(repo, "docs", "wiki", "alpha.md");
  const before = legacyNote({ name: "alpha", pin, sources: ["src/a.txt"] });
  writeFileSync(path, before);

  const r = migratePins(repo, "docs/wiki", { dryRun: true });
  assert.deepEqual(r.migrated, ["alpha.md"]);
  assert.equal(readFileSync(path, "utf8"), before, "--check must never write");
});

test("migratePins: a dir source migrates to its dir digest AT the pin", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  mkdirSync(join(repo, "src", "dir1"), { recursive: true });
  writeFileSync(join(repo, "src", "dir1", "f1.txt"), "f1\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "add dir1");
  const pin = git(repo, "rev-parse", "HEAD");
  const path = join(repo, "docs", "wiki", "alpha.md");
  writeFileSync(path, legacyNote({ name: "alpha", pin, sources: ["src/dir1"] }));

  const r = migratePins(repo, "docs/wiki");
  assert.deepEqual(r.migrated, ["alpha.md"]);
  assert.deepEqual(validateFreshness(repo, "docs/wiki").fails, []);
});

test("migratePins: already-blob-pinned and mixed notes are left for the freshness gate, not silently touched", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  const sha = git(repo, "hash-object", "src/a.txt");
  const blobPath = join(repo, "docs", "wiki", "already.md");
  const blobBefore = `---\nname: already\ndescription: d\nkind: component\nsources:\n  - src/a.txt@${sha}\n---\n\n# already\n`;
  writeFileSync(blobPath, blobBefore);
  const mixedPath = join(repo, "docs", "wiki", "mixed.md");
  const mixedBefore = `---\nname: mixed\ndescription: d\nkind: component\nsources:\n  - src/a.txt@${sha}\n  - src/other.txt\n---\n\n# mixed\n`;
  writeFileSync(mixedPath, mixedBefore);

  const r = migratePins(repo, "docs/wiki");
  assert.deepEqual(r.migrated, []);
  assert.deepEqual(r.reported, []);
  assert.equal(readFileSync(blobPath, "utf8"), blobBefore);
  assert.equal(readFileSync(mixedPath, "utf8"), mixedBefore);
});

test("CLI: --check exits 1 and names the count with legacy notes, 0 without; non-check exits 1 only when something is reported", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const pin = git(repo, "rev-parse", "HEAD");
  const cliPath = new URL("../grounding-wiki/scripts/migrate-pins.mjs", import.meta.url).pathname;
  const run = (args) => spawnSync(process.execPath, [cliPath, ...args], { encoding: "utf8" });

  writeFileSync(join(repo, "docs", "wiki", "alpha.md"), legacyNote({ name: "alpha", pin, sources: ["src/a.txt"] }));
  let r = run(["--check", repo, "docs/wiki"]);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /1 note\(s\) use legacy commit pins/);

  r = run([repo, "docs/wiki"]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /migrated: alpha\.md/);

  r = run(["--check", repo, "docs/wiki"]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /OK: no legacy-pinned notes/);
});
