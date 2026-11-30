// grounding-wiki.repin-blob.test.mjs — spec 076 T003: repin.mjs one-arg (blob) form,
// planFreshness's blob diff classification + REVIEW fallback, and cli.mjs plan's emitted
// command for blob-pinned notes. Real-git fixtures, per R11.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import { removeFixtureDir } from "./fixture-teardown.mjs";
import { planFreshness } from "../grounding-wiki/gates/freshness.mjs";
import { currentSha } from "../grounding-wiki/gates/pins.mjs";
import { repinBlob } from "../grounding-wiki/scripts/repin.mjs";

const GIT_ID = ["-c", "user.email=test@test", "-c", "user.name=test"];
function git(cwd, ...args) {
  return execFileSync("git", [...GIT_ID, ...args], { cwd, encoding: "utf8" }).trim();
}

function makeRepo() {
  const repo = mkdtempSync(join(tmpdir(), "gw-repin-blob-"));
  git(repo, "init", "-q");
  mkdirSync(join(repo, "docs", "wiki"), { recursive: true });
  writeFileSync(join(repo, "docs", "wiki", "INDEX.md"), "# index\n");
  writeFileSync(join(repo, "plugin.json"), '{ "name": "x", "version": "0.1.0" }\n');
  git(repo, "add", "."); git(repo, "commit", "-qm", "c1");
  return repo;
}

test("repinBlob: rewrites a legacy (verified_against) note's sources to current content shas, drops the pin", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const notePath = join(repo, "docs", "wiki", "alpha.md");
  writeFileSync(notePath,
    `---\nname: alpha\ndescription: d\nkind: component\nsources:\n  - plugin.json\nverified_against: ${"a".repeat(40)}\n---\n\n# alpha\n`);

  const pins = repinBlob(notePath);
  const sha = currentSha(repo, "plugin.json");
  assert.deepEqual(pins, [{ path: "plugin.json", sha }]);
  const text = readFileSync(notePath, "utf8");
  assert.match(text, new RegExp(`- plugin\\.json@${sha}`));
  assert.doesNotMatch(text, /verified_against/);
});

test("repinBlob: refreshes an already blob-pinned note's stale pin to current content", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const notePath = join(repo, "docs", "wiki", "alpha.md");
  const oldSha = currentSha(repo, "plugin.json");
  writeFileSync(notePath, `---\nname: alpha\ndescription: d\nkind: component\nsources:\n  - plugin.json@${oldSha}\n---\n\n# alpha\n`);

  writeFileSync(join(repo, "plugin.json"), '{ "name": "x", "version": "0.2.0" }\n');
  git(repo, "add", "."); git(repo, "commit", "-qm", "bump");

  const pins = repinBlob(notePath);
  const newSha = currentSha(repo, "plugin.json");
  assert.notEqual(newSha, oldSha);
  assert.deepEqual(pins, [{ path: "plugin.json", sha: newSha }]);
});

test("repinBlob: refuses a note with no sources, or a missing source — note left untouched", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const noSources = join(repo, "docs", "wiki", "nosrc.md");
  writeFileSync(noSources, "---\nname: nosrc\ndescription: d\nkind: component\n---\n\n# nosrc\n");
  assert.throws(() => repinBlob(noSources), /no sources listed/);

  const missing = join(repo, "docs", "wiki", "missing.md");
  writeFileSync(missing, "---\nname: missing\ndescription: d\nkind: component\nsources:\n  - nope.txt\n---\n\n# missing\n");
  assert.throws(() => repinBlob(missing), /source missing from the working tree: nope\.txt/);
});

test("planFreshness: blob-pinned stamp-only diff plans a REPIN; repinBlob leaves the gate green", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const sha = currentSha(repo, "plugin.json");
  const notePath = join(repo, "docs", "wiki", "alpha.md");
  writeFileSync(notePath, `---\nname: alpha\ndescription: d\nkind: component\nsources:\n  - plugin.json@${sha}\n---\n\n# alpha\n`);

  writeFileSync(join(repo, "plugin.json"), '{ "name": "x", "version": "0.2.0" }\n');
  git(repo, "add", "."); git(repo, "commit", "-qm", "bump");

  const { entries, problems } = planFreshness(repo, "docs/wiki");
  assert.deepEqual(problems, []);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].cls, "REPIN", entries[0].reason);
  assert.equal(entries[0].pin, null, "blob entries carry no commit pin");
  assert.deepEqual(entries[0].files.map((f) => f.path), ["plugin.json"]);

  repinBlob(entries[0].absPath); // the emitted (one-arg) edit, run verbatim
  assert.deepEqual(planFreshness(repo, "docs/wiki").entries, [], "re-plan is empty after the re-pin");
});

test("planFreshness: blob-pinned content diff beyond stamps is NEEDS-REVIEW", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  writeFileSync(join(repo, "notes.txt"), "one\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "add notes.txt");
  const sha = currentSha(repo, "notes.txt");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"), `---\nname: alpha\ndescription: d\nkind: component\nsources:\n  - notes.txt@${sha}\n---\n\n# alpha\n`);

  writeFileSync(join(repo, "notes.txt"), "two\n"); // real content change, no version stamp
  git(repo, "add", "."); git(repo, "commit", "-qm", "content change");

  const { entries } = planFreshness(repo, "docs/wiki");
  assert.equal(entries.length, 1);
  assert.equal(entries[0].cls, "REVIEW");
  assert.match(entries[0].reason, /beyond version stamps/);
});

test("planFreshness: a blob pin whose content fell out of the object store defaults to REVIEW (never guesses REPIN)", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  writeFileSync(join(repo, "a.txt"), "one\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "add a");
  writeFileSync(join(repo, "a.txt"), "two\n");
  const staleSha = git(repo, "rev-parse", "HEAD:a.txt"); // pinned to "one", about to be orphaned
  git(repo, "add", "."); git(repo, "commit", "-qm", "change a");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"), `---\nname: alpha\ndescription: d\nkind: component\nsources:\n  - a.txt@${staleSha}\n---\n\n# alpha\n`);
  git(repo, "add", "."); git(repo, "commit", "-qm", "add note");
  writeFileSync(join(repo, "a.txt"), "three\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "change a again");

  // simulate the blob falling out of the store: a shallow clone never had it
  const clone = mkdtempSync(join(tmpdir(), "gw-repin-blob-clone-"));
  t.after(() => removeFixtureDir(clone));
  execFileSync("git", ["clone", "-q", "--depth", "1", `file://${repo}`, clone]);

  const { entries } = planFreshness(clone, "docs/wiki");
  assert.equal(entries.length, 1);
  assert.equal(entries[0].cls, "REVIEW");
  assert.match(entries[0].reason, /pinned content unreachable/);
});

test("planFreshness: a blob-pinned DIRECTORY source (no single blob to diff) defaults to REVIEW", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  mkdirSync(join(repo, "src", "dir1"), { recursive: true });
  writeFileSync(join(repo, "src", "dir1", "f1.txt"), "f1\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "add dir1");
  const sha = currentSha(repo, "src/dir1");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"), `---\nname: alpha\ndescription: d\nkind: component\nsources:\n  - src/dir1@${sha}\n---\n\n# alpha\n`);

  writeFileSync(join(repo, "src", "dir1", "f2.txt"), "f2\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "add f2");

  const { entries } = planFreshness(repo, "docs/wiki");
  assert.equal(entries.length, 1);
  assert.equal(entries[0].cls, "REVIEW");
  assert.match(entries[0].reason, /pinned content unreachable/);
});

test("planFreshness: a mixed-pin note is a problem, not a plannable entry", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  writeFileSync(join(repo, "b.txt"), "x\n");
  git(repo, "add", "."); git(repo, "commit", "-qm", "add b");
  const sha = currentSha(repo, "plugin.json");
  writeFileSync(join(repo, "docs", "wiki", "alpha.md"),
    `---\nname: alpha\ndescription: d\nkind: component\nsources:\n  - plugin.json@${sha}\n  - b.txt\n---\n\n# alpha\n`);

  const { entries, problems } = planFreshness(repo, "docs/wiki");
  assert.deepEqual(entries, []);
  assert.ok(problems.some((p) => p.includes("alpha.md") && p.includes("malformed")), JSON.stringify(problems));
});

test("cli.mjs plan: a blob-pinned RE-PIN-ONLY entry emits the one-arg repin command", (t) => {
  const repo = makeRepo();
  t.after(() => removeFixtureDir(repo));
  const sha = currentSha(repo, "plugin.json");
  const notePath = join(repo, "docs", "wiki", "alpha.md");
  writeFileSync(notePath, `---\nname: alpha\ndescription: d\nkind: component\nsources:\n  - plugin.json@${sha}\n---\n\n# alpha\n`);
  writeFileSync(join(repo, "plugin.json"), '{ "name": "x", "version": "0.2.0" }\n');
  git(repo, "add", "."); git(repo, "commit", "-qm", "bump");

  const cliPath = new URL("../grounding-wiki/gates/cli.mjs", import.meta.url).pathname;
  const r = spawnSync(process.execPath, [cliPath, "plan", repo, "docs/wiki"], { encoding: "utf8" });
  const repinScript = new URL("../grounding-wiki/scripts/repin.mjs", import.meta.url).pathname;
  assert.match(r.stdout, new RegExp(`node ${repinScript.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} ${notePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "m"));

  // run the emitted command verbatim, then confirm the gate goes green
  const cmdLine = r.stdout.split("\n").find((l) => l.startsWith("node "));
  const [, scriptPath, argNote] = cmdLine.split(" ");
  const out = execFileSync(process.execPath, [scriptPath, argNote], { encoding: "utf8" });
  assert.match(out, /@/);
  assert.deepEqual(planFreshness(repo, "docs/wiki").entries, []);
});
