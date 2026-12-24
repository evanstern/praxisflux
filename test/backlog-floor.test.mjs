// backlog-floor.test.mjs — TASK-0157: the Backlog.md version floor. The CLI runs against stub
// `backlog` scripts on a reduced PATH (CI has no real binary) that log their argv; the library
// functions cover the states a stub cannot reach.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync, chmodSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import {
  MINIMUM_VERSION, CONFIG_PATHS, parseVersion, meetsFloor, probeBinary, classifyBoard,
} from "../pdlc/scripts/backlog-floor.mjs";
import { removeFixtureDir } from "./fixture-teardown.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const CLI = join(repo, "pdlc", "scripts", "backlog-floor.mjs");
const PLANT = join(repo, "pdlc", "scripts", "plant.mjs");

const V1 = 'project_name: "p"\n';
const V2 = 'project_name: "p"\nbacklog_data_version: "v2.0.2"\n';

/** A project root plus a sibling `bin/` holding the stub. The argv log stays outside root. */
function scratch({ stub, files = {}, dirs = [] } = {}) {
  const base = mkdtempSync(join(tmpdir(), "backlog-floor-"));
  const root = join(base, "root");
  const bin = join(base, "bin");
  const log = join(base, "argv.log");
  mkdirSync(root);
  mkdirSync(bin);
  if (stub !== undefined) {
    writeFileSync(join(bin, "backlog"), `#!/bin/sh\necho "$@" >> '${log}'\n${stub}\n`);
    chmodSync(join(bin, "backlog"), 0o755);
  }
  for (const d of dirs) mkdirSync(join(root, d), { recursive: true });
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  const run = (script = CLI, args = ["--root", root]) =>
    spawnSync(process.execPath, [script, ...args], { encoding: "utf8", env: { PATH: bin } });
  const argv = () => (existsSync(log) ? readFileSync(log, "utf8").trim().split("\n") : []);
  return { root, run, argv, done: () => removeFixtureDir(base) };
}

function snapshot(dir) {
  return readdirSync(dir, { recursive: true }).sort().map((rel) => {
    const s = statSync(join(dir, rel));
    return s.isDirectory() ? [rel] : [rel, readFileSync(join(dir, rel), "utf8"), s.mtimeMs];
  });
}

test("the minimum is 2.0.5", () => {
  assert.equal(MINIMUM_VERSION, "2.0.5");
});

test("version ordering is numeric per component; a prerelease of the minimum is below it", () => {
  const ok = (v) => meetsFloor(parseVersion(v));
  for (const v of ["2.0.5", "2.0.6", "2.0.10", "2.1.0", "2.10.0", "3.0.0", "2.0.6-rc.1", "2.0.5+build.1"]) {
    assert.equal(ok(v), true, v);
  }
  for (const v of ["2.0.4", "1.55.3", "1.99.99", "2.0.5-rc.1", "2.0.0"]) assert.equal(ok(v), false, v);
  assert.equal(meetsFloor(parseVersion("2.10.0"), "2.9.0"), true);
  assert.equal(meetsFloor(parseVersion("2.0.9"), "2.0.10"), false);
  for (const v of ["", "v2.0.5", "2.0", "backlog 2.0.5", "2.0.5\n2.0.5"]) assert.equal(parseVersion(v), null, v);
});

for (const [name, stub, state, status, version] of [
  ["at the minimum", "echo 2.0.5", "ok", 0, "2.0.5"],
  ["above the minimum", "echo 2.0.10", "ok", 0, "2.0.10"],
  ["1.x", "echo 1.55.3", "below-floor", 1, "1.55.3"],
  ["prerelease of the minimum", "echo 2.0.5-rc.1", "below-floor", 1, "2.0.5-rc.1"],
  ["garbage output", "echo what", "unreadable", 1, null],
  ["empty output", ":", "unreadable", 1, null],
  ["failed run that still prints a version", "echo 2.0.5\nexit 7", "unreadable", 1, null],
  ["absent", undefined, "absent", 3, null],
]) {
  test(`CLI: ${name} -> binary ${state}, exit ${status}, only --version run`, () => {
    const s = scratch({ stub, files: { "backlog/config.yml": V1 } });
    try {
      const before = snapshot(s.root);
      const r = s.run();
      assert.equal(r.status, status, r.stdout + r.stderr);
      const report = JSON.parse(r.stdout);
      assert.equal(report.binary.state, state);
      assert.equal(report.binary.version, version);
      assert.equal(report.minimum, "2.0.5");
      assert.deepEqual(report.board, { data: "1.x", config: "backlog/config.yml", reason: null });
      if (state === "below-floor" || state === "unreadable") {
        assert.match(report.upgrade, /npm i -g backlog\.md@latest/);
        assert.match(report.upgrade, /brew upgrade backlog-md/);
      } else {
        assert.equal(report.upgrade, null);
      }
      assert.deepEqual(s.argv(), stub === undefined ? [] : ["--version"]);
      assert.deepEqual(snapshot(s.root), before, "no file under root may change");
    } finally { s.done(); }
  });
}

test("a non-ENOENT spawn error is unreadable, not absent", () => {
  const r = probeBinary({ run: () => ({ error: Object.assign(new Error("denied"), { code: "EACCES" }) }) });
  assert.equal(r.state, "unreadable");
});

for (const config of CONFIG_PATHS) {
  test(`board data: ${config} classifies as 1.x or 2.x by the top-level key`, () => {
    for (const [text, data] of [[V1, "1.x"], [V2, "2.x"], [`${V1}  backlog_data_version: x\n# backlog_data_version: x\n`, "1.x"]]) {
      const s = scratch({ files: { [config]: text } });
      try {
        assert.deepEqual(classifyBoard(s.root), { data, config, reason: null });
      } finally { s.done(); }
    }
  });
}

test("board data: none only with no config and no board directory", () => {
  const s = scratch({ files: { "README.md": "x" } });
  try {
    assert.equal(classifyBoard(s.root).data, "none");
  } finally { s.done(); }
});

test("board data: a root backlog.config.yml decides beside a config-less custom board dir", () => {
  const s = scratch({ files: { "backlog.config.yml": V2 }, dirs: ["backlog/tasks"] });
  try {
    assert.equal(classifyBoard(s.root).data, "2.x");
  } finally { s.done(); }
});

for (const [name, setup] of [
  ["backlog/ without a config", { dirs: ["backlog"] }],
  [".backlog/ without a config", { dirs: [".backlog"] }],
  ["two configs", { files: { "backlog/config.yml": V2, "backlog.config.yml": V2 } }],
  ["an unreadable config", { dirs: ["backlog/config.yml"] }], // a directory: unreadable even as root
]) {
  test(`board data: ${name} is unknown`, () => {
    const s = scratch(setup);
    try {
      const board = classifyBoard(s.root);
      assert.equal(board.data, "unknown");
      assert.ok(board.reason);
    } finally { s.done(); }
  });
}

test("CLI: a bad flag or a missing root is a usage error (exit 2)", () => {
  const s = scratch({ stub: "echo 2.0.5" });
  try {
    for (const args of [["--bogus"], ["--root"], ["--root", join(s.root, "nope")]]) {
      const r = s.run(CLI, args);
      assert.equal(r.status, 2, `${args.join(" ")}: ${r.stdout}`);
      assert.match(r.stderr, /usage: backlog-floor\.mjs/);
    }
    assert.deepEqual(s.argv(), []);
  } finally { s.done(); }
});

for (const peer of ["jira", "backlog"]) {
  test(`plant.mjs --peer ${peer} succeeds with no backlog on PATH`, () => {
    const s = scratch();
    try {
      const r = s.run(PLANT, ["--root", s.root, "--peer", peer]);
      assert.equal(r.status, 0, r.stdout + r.stderr);
      assert.ok(readFileSync(join(s.root, "AGENTS.md"), "utf8").includes(`pdlc:peer:${peer} BEGIN`));
    } finally { s.done(); }
  });
}
