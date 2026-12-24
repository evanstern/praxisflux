import { test } from "node:test";
import assert from "node:assert/strict";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const script = join(repo, "architecture-explorer", "scripts", "check_layout.mjs");
const fixtures = join(repo, "test", "fixtures", "architecture-explorer");
const run = (name) => spawnSync(process.execPath, [script, join(fixtures, name)], { encoding: "utf8" });

test("architecture-explorer check_layout: a clean diagram passes", () => {
  const r = run("layout-clean.json");
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /0 errors, 0 warnings/);
});

test("architecture-explorer check_layout: overlapping boxes report an error", () => {
  const r = run("layout-overlap.json");
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /ERROR box-overlap\s+boxes a and b overlap/);
});
