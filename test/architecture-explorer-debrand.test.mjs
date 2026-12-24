import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

// Spec 078 R3: no shipped file carries the source's organization-specific material. lib/ is the
// vendored chassis copy, not adopted material.
const plugin = join(dirname(fileURLToPath(import.meta.url)), "..", "architecture-explorer");
const FORBIDDEN = /confluence|standup|lilac|sunflower/i;

const files = readdirSync(plugin, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => join(e.parentPath, e.name))
  .filter((p) => !relative(plugin, p).startsWith(`lib${sep}`));

test("architecture-explorer: no shipped file contains a forbidden organization term", () => {
  assert.ok(files.length > 15, "expected the skill, references, scripts and gates");
  const hits = files.flatMap((p) => {
    const text = `${relative(plugin, p)}\n${readFileSync(p, "utf8")}`;
    return text.split("\n").filter((l) => FORBIDDEN.test(l)).map((l) => `${relative(plugin, p)}: ${l.trim()}`);
  });
  assert.deepEqual(hits, []);
});

test("architecture-explorer: no shipped file keeps the old path placeholder or Python link check", () => {
  for (const p of files) {
    assert.doesNotMatch(readFileSync(p, "utf8"), /<SKILL_DIR>|check_links\.py/, relative(plugin, p));
  }
});
