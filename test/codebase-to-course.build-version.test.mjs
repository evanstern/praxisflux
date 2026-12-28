// codebase-to-course.build-version.test.mjs — build.sh records the plugin version in
// .c2c-version on a chrome refresh, reads it on a standalone build, and fails without both.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const references = fileURLToPath(new URL("../codebase-to-course/skills/codebase-to-course/references", import.meta.url));

// A fake plugin root (manifest version 9.9.9) and a course folder that has no chrome yet.
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "c2c-build-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const plugin = join(root, "plugin");
  const refs = join(plugin, "skills/codebase-to-course/references");
  cpSync(references, refs, { recursive: true });
  mkdirSync(join(plugin, ".claude-plugin"));
  writeFileSync(join(plugin, ".claude-plugin/plugin.json"), '{\n  "version": "9.9.9"\n}\n');
  const course = join(root, "course");
  mkdirSync(join(course, "modules"), { recursive: true });
  for (const f of ["build.sh", "_base.html", "_footer.html"]) cpSync(join(refs, f), join(course, f));
  writeFileSync(join(course, "modules/01.html"), '<section class="module" id="module-1"></section>\n');
  return { plugin, refs, course };
}

function build(course, env = {}) {
  const base = { ...process.env };
  delete base.C2C_REFERENCES;
  delete base.CLAUDE_PLUGIN_ROOT;
  return spawnSync("bash", ["build.sh"], { cwd: course, env: { ...base, ...env }, encoding: "utf8" });
}

const stamped = (course, version) =>
  readFileSync(join(course, "index.html"), "utf8").includes(`codebase-to-course ${version}</span>`);

for (const [name, env] of [
  ["C2C_REFERENCES", (f) => ({ C2C_REFERENCES: f.refs })],
  ["CLAUDE_PLUGIN_ROOT", (f) => ({ CLAUDE_PLUGIN_ROOT: f.plugin })],
]) {
  test(`build.sh: a refresh through ${name} writes .c2c-version`, (t) => {
    const f = fixture(t);
    const r = build(f.course, env(f));
    assert.equal(r.status, 0, r.stderr);
    assert.equal(readFileSync(join(f.course, ".c2c-version"), "utf8"), "9.9.9\n");
    assert.ok(stamped(f.course, "9.9.9"));
  });
}

test("build.sh: a standalone build reads .c2c-version", (t) => {
  const f = fixture(t);
  writeFileSync(join(f.course, ".c2c-version"), "1.2.3\n");
  const r = build(f.course);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(stamped(f.course, "1.2.3"));
  assert.equal(readFileSync(join(f.course, ".c2c-version"), "utf8"), "1.2.3\n");
});

test("build.sh: no manifest and no .c2c-version stops before index.html", (t) => {
  const f = fixture(t);
  const r = build(f.course);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /C2C_REFERENCES/);
  assert.match(r.stderr, /CLAUDE_PLUGIN_ROOT/);
  assert.ok(!existsSync(join(f.course, "index.html")));
});

for (const [name, env] of [
  ["C2C_REFERENCES", (f) => ({ C2C_REFERENCES: f.refs })],
  ["CLAUDE_PLUGIN_ROOT", (f) => ({ CLAUDE_PLUGIN_ROOT: f.plugin })],
]) {
  test(`build.sh: a manifest reached through ${name} wins without a chrome refresh`, (t) => {
    const f = fixture(t);
    rmSync(join(f.refs, "main.js"));
    writeFileSync(join(f.course, ".c2c-version"), "1.2.3\n");
    const r = build(f.course, env(f));
    assert.equal(r.status, 0, r.stderr);
    assert.doesNotMatch(r.stdout, /chrome refreshed/);
    assert.ok(stamped(f.course, "9.9.9"));
    assert.equal(readFileSync(join(f.course, ".c2c-version"), "utf8"), "1.2.3\n");
  });
}
