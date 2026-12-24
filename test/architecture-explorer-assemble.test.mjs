import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const script = join(repo, "architecture-explorer", "scripts", "assemble.mjs");
const fixture = join(repo, "test", "fixtures", "architecture-explorer", "work");

function tree(t) {
  const out = mkdtempSync(join(tmpdir(), "ax-assemble-"));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  cpSync(fixture, join(out, "work"), { recursive: true });
  return out;
}
const run = (out) => spawnSync(process.execPath, [script, out], { encoding: "utf8" });

test("architecture-explorer assemble: a minimal valid work tree assembles", (t) => {
  const out = tree(t);
  const r = run(out);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const data = readFileSync(join(out, "site", "data.js"), "utf8");
  assert.match(data, /window\.EXPLORER = /);
  const json = JSON.parse(data.slice(data.indexOf("{"), data.lastIndexOf("}") + 1));
  assert.deepEqual(json.nodes.map((n) => n.id), ["system", "web", "web-app"]);
});

test("architecture-explorer assemble: a diagram box pointing at a missing node exits 1", (t) => {
  const out = tree(t);
  const file = join(out, "work", "diagrams", "i.json");
  const d = JSON.parse(readFileSync(file, "utf8"));
  d.boxes[0].node = "nowhere";
  writeFileSync(file, JSON.stringify(d));
  const r = run(out);
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /ERROR diagram i: next points at unknown node nowhere/);
});
