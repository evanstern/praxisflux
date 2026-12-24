#!/usr/bin/env node
// backlog-floor.mjs — the Backlog.md version floor and board-data probe pdlc:bootstrap runs
// when the backlog peer is opted in (TASK-0157). Dual-use via lib/cli.mjs's runAsCli.
//
// The ONLY backlog command this ever runs is `backlog --version`. On a 1.x board, Backlog.md
// 2.x migrates data on almost any other command; `--version` leaves files unchanged. The board
// state comes from reading the config files, never from the CLI. This script writes nothing.
//
// Usage: node backlog-floor.mjs [--root <dir>]     (default: the current directory)
// Output: JSON on stdout. Exit codes report the BINARY only; read `board.data` from the JSON.
//   0  binary ok (at or above the minimum)
//   1  binary below-floor or unreadable
//   2  usage error (stderr)
//   3  binary absent
//
// Gates never call this: they assume only git, node and a shell (decision-0002).
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, resolve as resolvePath } from "node:path";
import { spawnSync } from "node:child_process";

import { runAsCli } from "../lib/cli.mjs";

/** The single source in code of the supported Backlog.md floor. */
export const MINIMUM_VERSION = "2.0.5";

/** The three places a board config can live (the last one serves custom board dirs). */
export const CONFIG_PATHS = ["backlog/config.yml", ".backlog/config.yml", "backlog.config.yml"];
const BOARD_DIRS = ["backlog", ".backlog"];

export const EXIT = { ok: 0, "below-floor": 1, unreadable: 1, absent: 3 };

export const UPGRADE_INSTRUCTION =
  "Upgrade Backlog.md: `npm i -g backlog.md@latest` (npm) or `brew upgrade backlog-md` (Homebrew). " +
  "The binary is machine-wide: after the upgrade, every other Backlog.md project on this machine " +
  "migrates on its first command.";

const VERSION = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;

/** `{ core: [major, minor, patch], prerelease }`, or null when `text` is not a version. */
export function parseVersion(text) {
  const m = VERSION.exec(String(text).trim());
  if (!m) return null;
  return { core: [Number(m[1]), Number(m[2]), Number(m[3])], prerelease: m[4] ?? null };
}

/** True when `version` (parsed) is at or above `minimum`. Components compare numerically; a
 *  prerelease of the minimum itself is below it. */
export function meetsFloor(version, minimum = MINIMUM_VERSION) {
  const floor = parseVersion(minimum).core;
  for (let i = 0; i < 3; i++) {
    if (version.core[i] !== floor[i]) return version.core[i] > floor[i];
  }
  return version.prerelease === null;
}

/** The default runner: `backlog --version`, nothing else. */
function runVersion(env) {
  return spawnSync("backlog", ["--version"], {
    encoding: "utf8",
    env,
    timeout: 30_000,
    shell: process.platform === "win32", // npm installs a .cmd shim there
  });
}

/** `{ state, version, reason }` where state is absent | below-floor | ok | unreadable.
 *  `run` is injectable; it returns a spawnSync-shaped result. */
export function probeBinary({ env = process.env, run = runVersion } = {}) {
  const r = run(env);
  if (r.error?.code === "ENOENT") return { state: "absent", version: null, reason: "no `backlog` on PATH" };
  if (r.error) return { state: "unreadable", version: null, reason: `\`backlog --version\` failed: ${r.error.message}` };
  if (r.status !== 0) {
    return { state: "unreadable", version: null, reason: `\`backlog --version\` exited ${r.status ?? r.signal}` };
  }
  const text = String(r.stdout ?? "").trim();
  const parsed = parseVersion(text);
  if (!parsed) {
    return { state: "unreadable", version: null, reason: `\`backlog --version\` printed ${JSON.stringify(text.slice(0, 80))}` };
  }
  return { state: meetsFloor(parsed) ? "ok" : "below-floor", version: text, reason: null };
}

/** `{ data, config, reason }` where data is none | 1.x | 2.x | unknown. Reads files only. */
export function classifyBoard(root, { exists = existsSync, read = (p) => readFileSync(p, "utf8") } = {}) {
  const configs = CONFIG_PATHS.filter((p) => exists(join(root, p)));
  if (configs.length > 1) {
    return { data: "unknown", config: null, reason: `more than one board config: ${configs.join(", ")}` };
  }
  if (configs.length === 0) {
    const dirs = BOARD_DIRS.filter((d) => exists(join(root, d)));
    if (dirs.length === 0) return { data: "none", config: null, reason: null };
    return { data: "unknown", config: null, reason: `${dirs.map((d) => `${d}/`).join(", ")} exists without a board config` };
  }
  const [config] = configs;
  let text;
  try {
    text = read(join(root, config));
  } catch (err) {
    return { data: "unknown", config, reason: `cannot read ${config}: ${err.code ?? err.message}` };
  }
  // Column 0 only: a nested or commented mention is not the top-level key.
  return { data: /^backlog_data_version:/m.test(text) ? "2.x" : "1.x", config, reason: null };
}

/** The whole report for one project root. */
export function checkFloor({ root, env, run, exists, read } = {}) {
  root = resolvePath(root ?? process.cwd());
  const binary = probeBinary({ env, run });
  const upgrade = binary.state === "below-floor" || binary.state === "unreadable" ? UPGRADE_INSTRUCTION : null;
  return { schema: 1, root, minimum: MINIMUM_VERSION, binary, board: classifyBoard(root, { exists, read }), upgrade };
}

if (runAsCli(import.meta.url)) {
  const args = process.argv.slice(2);
  const usage = () => {
    console.error("usage: backlog-floor.mjs [--root <dir>]");
    process.exit(2);
  };
  if (args.length !== 0 && !(args.length === 2 && args[0] === "--root")) usage();
  const root = args[1] ?? process.cwd();
  // A mistyped root would otherwise read as "no board" and invite an init.
  if (!existsSync(root) || !statSync(root).isDirectory()) usage();

  const report = checkFloor({ root });
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = EXIT[report.binary.state];
}
