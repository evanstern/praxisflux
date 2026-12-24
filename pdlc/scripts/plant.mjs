#!/usr/bin/env node
// plant.mjs — deterministic planting for pdlc:bootstrap (dual-use: library + CLI).
//
// Renders the grounding template (peer blocks stripped unless opted in) and lands it in the
// target project's AGENTS.md — load-bearing for every harness, not just Claude Code (spec 074):
// a fresh AGENTS.md when none exists, appended when one exists without pdlc markers,
// replaced-between-markers on refresh. A block whose on-disk content differs from what this
// version would plant is reported as `drifted` and is never overwritten without --force — the
// skill shows the diff and gets consent first. CLAUDE.md is planted as a thin pointer (first
// line `@AGENTS.md`); Claude Code expands that import, so a Claude Code session loads the same
// grounding it always has. An already-planted host carrying the old CLAUDE.md-resident block
// migrates on re-plant — honest drift needing `--force` (R4): the old block is REPLACED by a new
// render in AGENTS.md, so text added inside it is deleted. `--diff` shows that before anyone
// consents. Also stamps the `.pdlc` sentinel and gitignores `.handoff/`. Writes nothing under
// root in --check or --diff mode.
//
// Absent peers leave a deterministic trace: the sentinel records the known peers NOT opted
// in under `peersOmitted`, and the CLI prints a one-line stderr notice per omitted peer
// naming its stripped block — omission stays the opt-out, but never a silent one.
//
// OPT-IN HOOKS (spec 051, TASK-101). Besides the grounding block and peers, a host may opt
// into the hardened **root-guard PreToolUse hook** with `--hook root-guard`. Unlike the
// grounding block (marked text) and the peers (their own CLIs), this planting COPIES files
// into the host: BOTH `pdlc/hooks/root-guard-hook.mjs` AND its scanner
// `pdlc/hooks/shell-scan.mjs` (the hook imports `./shell-scan.mjs` — a planted hook missing
// its scanner is a broken hook) land in `<root>/.claude/hooks/`, and two `PreToolUse`
// entries are MERGED into `<root>/.claude/settings.json` (Bash → pre-bash;
// Write|Edit|NotebookEdit → pre-write), preserving any hooks already there. It is opt-in,
// **never default-on**: a hard blocker (exit 2) enforcing the root-read-only + worktree-only
// workflow doctrine is praxisflux's own convention, not universal — wiring it by default
// would break bootstrap's "safe to install anywhere" property (spec 051 Phase 1 decision
// #5). Absent `--hook`, nothing is copied or wired. The opt-in is recorded in the `.pdlc`
// sentinel's `hooks` array and re-presented as a default on update, exactly like the peers.
//
// The rendered PROJECT_NAME never blindly trusts basename(root) (the TASK-43 dogfood trap:
// planting from a worktree named task-43 bakes "# task-43 — …" into the block). Ladder:
// an explicit --name wins; else the name the `.pdlc` sentinel already records; else, when
// root is a git WORKTREE (.git is a `gitdir:` file), the PRIMARY checkout's basename; else
// basename(root). Once planted the name is sticky — a re-plant from a differently-named
// checkout of the same project is `unchanged`, never spuriously `drifted`; only --name
// changes it, and that change surfaces as honest drift (consent + --force).
//
// --diff prints a unified diff (`git diff --no-index`) of each on-disk block — AGENTS.md, and a
// legacy one in CLAUDE.md — against the render the same flags would plant. Empty output means
// no block differs, or no block exists (said on stderr). It exits 0 either way.
//
//   node plant.mjs --root <dir> [--name <name>] [--peer backlog] [--peer spec-kit] [--peer jira] [--hook root-guard] [--local-only] [--check] [--diff] [--force]
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { copyFile, ensureExclude, ensureGitignore, verifyPresent } from "../lib/installer.mjs";
import { render } from "../lib/template.mjs";
import { runAsCli } from "../lib/cli.mjs";

const here = dirname(fileURLToPath(import.meta.url));
export const PEERS = ["backlog", "spec-kit", "jira"];
// Opt-in planted hooks (spec 051). Each names a copy-into-host artifact wired via the host's
// own .claude/settings.json — NOT a marked CLAUDE.md block and NOT a peer utility CLI.
export const HOOKS = ["root-guard"];
// The two files the root-guard hook needs in the host (the .mjs imports the scanner).
const ROOT_GUARD_FILES = ["root-guard-hook.mjs", "shell-scan.mjs"];
export const SENTINEL = ".pdlc";
// Local-only planting mode (spec 060). Always-on: every artifact pdlc's OWN plant creates
// or a peer init creates that the sweep touches regardless of which peer CLI is installed
// (specs/, docs/wiki/ — this repo hand-authors both with no spec-kit). Peer- and
// hook-conditional lines are added only for what was actually opted into (R2) — excluding a
// path the host's own team tracks would hide their files from their own `git status`.
const ALWAYS_ON_EXCLUDES = [
  "/.pdlc", "/CLAUDE.md", "/AGENTS.md", "/.handoff/", "/.worktrees/",
  "/specs/", "/docs/wiki/", "/.claude/agents/", "/.claude/model-tiers.json",
  "/.claude/commands/", "/.claude/skills/",
];

/** The scoped `.git/info/exclude` line set for `{ peers, hooks }` (spec 060 R2). */
export function excludeSet({ peers = [], hooks = [] } = {}) {
  const lines = [...ALWAYS_ON_EXCLUDES];
  if (peers.includes("backlog")) lines.push("/backlog/");
  if (peers.includes("spec-kit")) lines.push("/.specify/");
  if (hooks.includes("root-guard")) lines.push("/.claude/settings.json", "/.claude/hooks/");
  return lines;
}
const BEGIN = /^<!-- pdlc:grounding BEGIN\b.*$/m;
const END = "<!-- pdlc:grounding END -->";
// R2: CLAUDE.md's load-bearing content is this one line — Claude Code expands the import so a
// Claude Code session loads the exact same grounding bytes AGENTS.md carries.
export const POINTER = "@AGENTS.md";

/** Drop a peer's block (markers + content) from `text`; keep it when opted in. */
function stripPeerBlock(text, name) {
  const re = new RegExp(`\\n?<!-- pdlc:peer:${name} BEGIN -->[\\s\\S]*?<!-- pdlc:peer:${name} END -->\\n?`);
  return text.replace(re, "\n").replace(/\n{3,}/g, "\n\n");
}

/** The exact grounding block this plugin version would plant for `peers`. */
export function renderGrounding(templateText, { projectName, version, peers = [] }) {
  let out = render(templateText, { PROJECT_NAME: projectName, PDLC_VERSION: version });
  for (const p of PEERS) if (!peers.includes(p)) out = stripPeerBlock(out, p);
  return out.trim() + "\n";
}

/**
 * Resolve the PROJECT_NAME the grounding heading renders. Ladder: explicit override >
 * the name the `.pdlc` sentinel recorded at a previous plant > for a git worktree
 * (`.git` is a `gitdir:` pointer file), the PRIMARY checkout's basename — parsed from
 * the pointer's `…/.git/worktrees/<x>` shape — > basename(root) as the last fallback.
 */
export function resolveProjectName(root, { name, recorded } = {}) {
  if (name) return name;
  if (recorded) return recorded;
  try {
    const m = /^gitdir:\s*(.+?)\s*$/m.exec(readFileSync(join(root, ".git"), "utf8"));
    // …/.git/worktrees/<x> → the primary checkout is the directory holding .git.
    // A relative pointer resolves against the worktree root; non-worktree pointer
    // files (e.g. a submodule's …/.git/modules/<x>) fall through to basename.
    const wt = m && /^(.+?)[\\/]\.git[\\/]worktrees[\\/][^\\/]+$/.exec(resolve(root, m[1]));
    if (wt) return basename(wt[1]);
  } catch { /* .git is a directory (plain repo) or absent (non-git dir) */ }
  return basename(root);
}

/** Split a CLAUDE.md into { before, block, after }, or null when it has no pdlc markers. */
export function extractBlock(text) {
  const begin = text.match(BEGIN);
  const endAt = begin ? text.indexOf(END, begin.index) : -1;
  if (endAt === -1) return null;
  const from = begin.index;
  const to = endAt + END.length;
  return { before: text.slice(0, from), block: text.slice(from, to).trim() + "\n", after: text.slice(to) };
}

// The two `PreToolUse` entries the root-guard hook wires into a host's .claude/settings.json.
// The command references the host copy via $CLAUDE_PROJECT_DIR (the same convention the repo's
// own Stop hook uses) — NOT ${CLAUDE_PLUGIN_ROOT}, which is unset in the host's own session.
export function rootGuardHookEntries() {
  const bin = 'node "$CLAUDE_PROJECT_DIR/.claude/hooks/root-guard-hook.mjs"';
  return [
    { matcher: "Bash", command: `${bin} pre-bash` },
    { matcher: "Write|Edit|NotebookEdit", command: `${bin} pre-write` },
  ];
}

/** Every command string already declared under settings.hooks.PreToolUse. */
function preToolUseCommands(settings) {
  return (settings?.hooks?.PreToolUse ?? []).flatMap((e) => (e?.hooks ?? []).map((h) => h?.command ?? ""));
}

/**
 * Is the root-guard hook FULLY wired in `root`? True iff both files are copied into
 * `.claude/hooks/` AND both PreToolUse commands are present in `.claude/settings.json`.
 */
function rootGuardWired(root) {
  const filesPresent = ROOT_GUARD_FILES.every((f) => existsSync(join(root, ".claude", "hooks", f)));
  if (!filesPresent) return false;
  const settingsPath = join(root, ".claude", "settings.json");
  if (!existsSync(settingsPath)) return false;
  let settings;
  try { settings = JSON.parse(readFileSync(settingsPath, "utf8")); } catch { return false; }
  const cmds = preToolUseCommands(settings);
  return rootGuardHookEntries().every(({ command }) => cmds.includes(command));
}

/**
 * Copy both hook files into `<root>/.claude/hooks/` and merge the two PreToolUse entries into
 * `<root>/.claude/settings.json`, preserving any hooks already there (idempotent — an entry
 * whose command is already present is not duplicated). Never called in --check mode.
 */
function wireRootGuard(root) {
  const srcDir = join(here, "..", "hooks");
  for (const f of ROOT_GUARD_FILES) copyFile(join(srcDir, f), join(root, ".claude", "hooks", f));

  const settingsPath = join(root, ".claude", "settings.json");
  let settings = {};
  if (existsSync(settingsPath)) {
    try { settings = JSON.parse(readFileSync(settingsPath, "utf8")); } catch { settings = {}; }
  }
  settings.hooks ??= {};
  settings.hooks.PreToolUse ??= [];
  const have = new Set(preToolUseCommands(settings));
  for (const { matcher, command } of rootGuardHookEntries()) {
    if (!have.has(command)) settings.hooks.PreToolUse.push({ matcher, hooks: [{ type: "command", command }] });
  }
  mkdirSync(dirname(settingsPath), { recursive: true });
  writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + "\n");
}

const readText = (path) => (existsSync(path) ? readFileSync(path, "utf8") : null);

function assertKnown(peers, hooks) {
  const unknown = peers.filter((p) => !PEERS.includes(p));
  if (unknown.length) throw new Error(`unknown peer(s): ${unknown.join(", ")} (known: ${PEERS.join(", ")})`);
  // Design invariant 2 (board-provider-seam.md): one board, singular. backlog and jira are
  // both "the board" — opting into both would leave two plans of record.
  if (peers.includes("backlog") && peers.includes("jira")) {
    throw new Error("peers backlog and jira are mutually exclusive — one board is the plan of record");
  }
  const unknownHooks = hooks.filter((h) => !HOOKS.includes(h));
  if (unknownHooks.length) throw new Error(`unknown hook(s): ${unknownHooks.join(", ")} (known: ${HOOKS.join(", ")})`);
}

/** What a plant of `root` would render and where the blocks are now. Reads only; shared by
 *  plant() and diffGrounding() so both resolve the name, version and peers the same way. */
function inspect(root, { peers, templatePath, version, name }) {
  templatePath ??= join(here, "..", "templates", "AGENTS.md");
  version ??= JSON.parse(readFileSync(join(here, "..", ".claude-plugin", "plugin.json"), "utf8")).version;
  let existing = null;
  try { existing = JSON.parse(readFileSync(join(root, SENTINEL), "utf8")); } catch { /* absent or invalid */ }
  const projectName = resolveProjectName(root, { name, recorded: existing?.name });
  const expected = renderGrounding(readFileSync(templatePath, "utf8"), { projectName, version, peers });
  const agentsCurrent = readText(join(root, "AGENTS.md"));
  const claudeCurrent = readText(join(root, "CLAUDE.md"));
  // R4: a legacy host planted before spec 074 carries the marked block in CLAUDE.md itself.
  const agentsFound = agentsCurrent ? extractBlock(agentsCurrent) : null;
  const legacyBlock = claudeCurrent ? extractBlock(claudeCurrent) : null;
  return { version, existing, projectName, expected, agentsCurrent, claudeCurrent, agentsFound, legacyBlock };
}

/** Unified diff of two strings, via git (no dependency). The temp files live outside any root. */
function unifiedDiff(label, onDisk, render_) {
  const tmp = mkdtempSync(join(tmpdir(), "pdlc-diff-"));
  try {
    for (const [dir, text] of [["on-disk", onDisk], ["new-render", render_]]) {
      mkdirSync(join(tmp, dir));
      writeFileSync(join(tmp, dir, label), text);
    }
    const r = spawnSync("git", ["-c", "core.autocrlf=false", "diff", "--no-index", "--no-color", "--no-ext-diff",
      "--no-textconv", "--src-prefix=a/", "--dst-prefix=b/", "-U3", "--", `on-disk/${label}`, `new-render/${label}`],
    { cwd: tmp, encoding: "utf8" });
    if (r.status !== 0 && r.status !== 1) throw new Error(`git diff failed: ${r.error?.message ?? r.stderr}`);
    return r.stdout;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/**
 * What `--force` would delete or change: each on-disk block against the new render. A host can
 * hold a block in AGENTS.md and a legacy one in CLAUDE.md; a forced plant drops both. Writes
 * nothing under `root`. Returns `{ blocks: <files holding a block>, diff }`.
 */
export function diffGrounding(root, { peers = [], templatePath, version, name } = {}) {
  root = resolve(root);
  assertKnown(peers, []);
  const { expected, agentsFound, legacyBlock } = inspect(root, { peers, templatePath, version, name });
  const found = [["AGENTS.md", agentsFound], ["CLAUDE.md", legacyBlock]].filter(([, b]) => b);
  return {
    blocks: found.map(([file]) => file),
    diff: found.map(([file, b]) => unifiedDiff(file, b.block, expected)).join(""),
  };
}

/**
 * Plant (or report on, with check:true) the PDLC grounding in `root`.
 * Returns { mode, agentsMd, claudeMd, gitignore, exclude, pdlcFile, hooks, projectName,
 * peersOmitted, modeSwitch, missing } (spec 074). `agentsMd` — the grounding BLOCK's state in
 * `<root>/AGENTS.md`, the load-bearing file every harness reads — is one of created | appended |
 * replaced | unchanged | drifted, same semantics `claudeMd` used to carry. `claudeMd` is now the
 * PLAIN POINTER's state in `<root>/CLAUDE.md` (first line `@AGENTS.md`): created (file absent) |
 * pointer-added (file present, lacked the pointer) | unchanged | migrated (a legacy
 * CLAUDE.md-resident block was removed and a new render planted in AGENTS.md, under --force) | drifted (a legacy block is
 * present and --force was not given — nothing written for the migration; R4). gitignore is
 * `present`|`added` in tracked mode or `skipped` in local-only mode (nothing is ever written to
 * `.gitignore` there — spec 060 R1); exclude is `skipped` in tracked mode (the exclude file is
 * never touched) or, in local-only mode, `unchanged`|`added`|`no-git` (R6: no `.git` yet —
 * nothing written, no throw); hooks is `absent` (root-guard not opted in), `installed` (opted
 * in and newly wired, or would be under --check), or `unchanged` (opted in and already fully
 * wired); projectName is the resolved heading name (see resolveProjectName); peersOmitted
 * lists the known peers not opted in at plant time (their blocks were stripped from the
 * rendered grounding); modeSwitch is `none` (no prior sentinel, or it agrees with the requested
 * localOnly), `drifted` (the sentinel recorded the other mode and --force was not given — the
 * sentinel is NOT advanced), or `applied` (a genuine switch, confirmed with --force). This is
 * diagnosable apart from `agentsMd`/`claudeMd` drift, which means on-disk content differs from
 * what this version renders — a different question entirely (spec 060 R4).
 */
export function plant(root, { peers = [], hooks = [], check = false, force = false, templatePath, version, name, localOnly = false } = {}) {
  root = resolve(root);
  assertKnown(peers, hooks);
  // The deterministic absent-peer trace: known peers not opted in, in KNOWN-peer order.
  const peersOmitted = PEERS.filter((p) => !peers.includes(p));

  // R3: the ignore-write happens FIRST — before CLAUDE.md, before the sentinel, before
  // wireRootGuard — so a first plant into a clean host never leaves `git status` dirty for a
  // beat. Local-only mode writes the scoped set to `.git/info/exclude` and touches nothing
  // under `.gitignore`, not even `.handoff/`; tracked mode is today's unchanged behaviour.
  let gitignore, exclude;
  if (localOnly) {
    gitignore = "skipped";
    const r = ensureExclude(root, excludeSet({ peers, hooks }), { dryRun: check });
    exclude = r.status; // no-git | unchanged | added
  } else {
    exclude = "skipped";
    gitignore = check
      ? (readGitignoreHas(root, ".handoff/") ? "present" : "added")
      : ensureGitignore(root, ".handoff/") ? "added" : "present";
  }

  const sentinelPath = join(root, SENTINEL);
  const {
    version: planted, existing, projectName, expected, agentsCurrent, claudeCurrent, agentsFound, legacyBlock,
  } = inspect(root, { peers, templatePath, version, name });
  const mode = existsSync(sentinelPath) ? "update" : "fresh";
  const agentsPath = join(root, "AGENTS.md");
  const claudePath = join(root, "CLAUDE.md");

  // --- AGENTS.md: the grounding BLOCK lives here now (R1). ---

  let agentsMd, nextAgents;
  if (legacyBlock && !agentsFound) {
    // The block has never been migrated: AGENTS.md has no block of its own to compare against.
    // Writing it is PART OF the migration, so it needs the same consent as the CLAUDE.md side —
    // nothing lands in AGENTS.md until --force (R4: "nothing written to either file").
    if (!force) {
      agentsMd = "drifted";
    } else {
      agentsMd = agentsCurrent ? "appended" : "created";
      nextAgents = agentsCurrent ? agentsCurrent.replace(/\n*$/, "\n\n") + expected : expected;
    }
  } else if (!agentsCurrent) {
    agentsMd = "created";
    nextAgents = expected;
  } else if (!agentsFound) {
    agentsMd = "appended";
    nextAgents = agentsCurrent.replace(/\n*$/, "\n\n") + expected;
  } else if (agentsFound.block === expected) {
    agentsMd = "unchanged";
  } else if (!force) {
    agentsMd = "drifted"; // on-disk block ≠ what this version plants; caller must confirm + --force
  } else {
    agentsMd = "replaced";
    // `after` still holds the newline that ended the END line, so the render drops its own.
    nextAgents = agentsFound.before + expected.replace(/\n$/, "") + agentsFound.after;
  }
  if (!check && nextAgents !== undefined) writeFileSync(agentsPath, nextAgents);

  // --- CLAUDE.md: a thin pointer (R2), or the legacy-block migration (R4). ---
  let claudeMd, nextClaude;
  if (legacyBlock) {
    if (!force) {
      claudeMd = "drifted"; // migration needs consent; nothing written to either file (R4)
    } else {
      claudeMd = "migrated";
      // Text outside the markers stays in CLAUDE.md, byte for byte, below the pointer — the
      // plant never moves it to AGENTS.md for the host. Only the block and the newline that
      // ended its END line go.
      const rest = legacyBlock.before + legacyBlock.after.replace(/^\r?\n/, "");
      if (rest.split("\n", 1)[0] === POINTER) nextClaude = rest;
      else if (!rest.trim()) nextClaude = `${POINTER}\n`;
      else nextClaude = `${POINTER}\n${rest.startsWith("\n") ? "" : "\n"}${rest}`;
    }
  } else if (!claudeCurrent) {
    claudeMd = "created";
    nextClaude = `${POINTER}\n`;
  } else if (claudeCurrent.split("\n", 1)[0] === POINTER) {
    claudeMd = "unchanged";
  } else {
    claudeMd = "pointer-added"; // project content survives untouched, below the new first line
    nextClaude = `${POINTER}\n\n${claudeCurrent}`;
  }
  if (!check && nextClaude !== undefined) writeFileSync(claudePath, nextClaude);

  // Opt-in root-guard hook: copy both files + merge the PreToolUse entries. `absent` when not
  // opted in; else `installed` (needs wiring — reported in --check, done for real otherwise)
  // or `unchanged` (already fully wired). Independent of the grounding block.
  let hooksReport = "absent";
  if (hooks.includes("root-guard")) {
    hooksReport = rootGuardWired(root) ? "unchanged" : "installed";
    if (!check && hooksReport === "installed") wireRootGuard(root);
  }

  const desired = { planted: "pdlc:bootstrap", version: planted, name: projectName, peers: [...peers].sort(), peersOmitted, hooks: [...hooks].sort(), localOnly };
  // peersOmitted is derived from peers, so comparing version + peers + name + hooks + localOnly is
  // enough — and tolerating an absent field keeps legacy sentinels (written before `peersOmitted`,
  // `name`, `hooks`, or `localOnly` existed) "unchanged" instead of churning them just to gain the
  // field (spec 060 R4).
  const same = existing && existing.version === desired.version &&
    JSON.stringify([...(existing.peers || [])].sort()) === JSON.stringify(desired.peers) &&
    (existing.name === undefined || existing.name === desired.name) &&
    (existing.hooks === undefined || JSON.stringify([...existing.hooks].sort()) === JSON.stringify(desired.hooks)) &&
    (existing.localOnly === undefined || existing.localOnly === desired.localOnly);
  // Spec 060 R4: a MODE SWITCH — the sentinel recorded the other planting mode than what's being
  // requested now — is honest drift, diagnosable apart from `agentsMd`/`claudeMd` drift (a
  // different question: on-disk content vs. this version's render). A legacy sentinel written
  // before `localOnly` existed is tracked mode by definition (`?? false`), so replanting tracked
  // over one is NOT a switch — only a genuine disagreement is. Unconfirmed, the sentinel must not
  // advance past it; `--force` is the same consent path block/pointer drift already requires.
  const modeSwitch = existing && (existing.localOnly ?? false) !== localOnly
    ? (force ? "applied" : "drifted") : "none";
  // A drifted, unconfirmed block or pointer migration — or an unconfirmed mode switch — means
  // nothing was planted for that facet: don't advance the sentinel past any of them (R3).
  const anyDrifted = agentsMd === "drifted" || claudeMd === "drifted" || modeSwitch === "drifted";
  const pdlcFile = anyDrifted ? (existing ? "unchanged" : "skipped")
    : same ? "unchanged" : existing ? "updated" : "written";
  if (!check && !same && !anyDrifted) {
    writeFileSync(sentinelPath, JSON.stringify({ ...desired, plantedAt: new Date().toISOString() }, null, 2) + "\n");
  }

  // .gitignore is never planted in local-only mode (R1), so it is not a required artifact there.
  const missing = check ? [] : verifyPresent(root, localOnly ? ["AGENTS.md", "CLAUDE.md", SENTINEL] : ["AGENTS.md", "CLAUDE.md", SENTINEL, ".gitignore"]);
  return { mode, agentsMd, claudeMd, gitignore, exclude, pdlcFile, hooks: hooksReport, projectName, peersOmitted, modeSwitch, missing };
}

function readGitignoreHas(root, entry) {
  const p = join(root, ".gitignore");
  if (!existsSync(p)) return false;
  return readFileSync(p, "utf8").split("\n").some((l) => l.trim() === entry);
}

if (runAsCli(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(name); return i === -1 ? undefined : args[i + 1]; };
  const root = opt("--root");
  if (!root) { console.error("usage: plant.mjs --root <dir> [--name <name>] [--peer backlog] [--peer spec-kit] [--peer jira] [--hook root-guard] [--local-only] [--check] [--diff] [--force]"); process.exit(2); }
  const peers = args.flatMap((a, i) => (a === "--peer" ? [args[i + 1]] : []));
  const hooks = args.flatMap((a, i) => (a === "--hook" ? [args[i + 1]] : []));
  if (args.includes("--diff")) {
    // No process.exit here: a piped stdout can be asynchronous, and exit would cut the diff short.
    const { blocks, diff } = diffGrounding(root, { peers, name: opt("--name") });
    if (!blocks.length) console.error("plant: no pdlc:grounding block in AGENTS.md or CLAUDE.md");
    process.stdout.write(diff);
  } else {
    const check = args.includes("--check");
    const report = plant(root, {
      peers, hooks, check, force: args.includes("--force"), name: opt("--name"),
      localOnly: args.includes("--local-only"),
    });
    for (const p of report.peersOmitted) {
      console.error(`plant: peer "${p}" omitted — pdlc:peer:${p} block stripped (recorded in ${SENTINEL} peersOmitted)`);
    }
    console.log(JSON.stringify(report, null, 2));
    // gitignore is "skipped" (never pending) in local-only mode; exclude is "skipped" (never
    // pending) in tracked mode. "no-git" is honest degradation, not convergence — it stays
    // pending until a real `git init` lets the exclude lines actually land (R6).
    const pending = report.agentsMd !== "unchanged" || report.claudeMd !== "unchanged" || report.pdlcFile !== "unchanged"
      || report.gitignore === "added" || report.hooks === "installed"
      || report.exclude === "added" || report.exclude === "no-git"
      || report.modeSwitch === "drifted";
    // --check: nonzero when planting would change something. A gate whose output doesn't say
    // what to do is half a gate (docs/wiki/gates-convention.md), and the JSON report alone
    // names the STATE (`drifted`) without naming the remedy — so print the fix on the failing
    // path. `drifted` and a merely-behind footprint take different first steps: the former must
    // be diffed before anyone consents to losing it, the latter just needs the plant to run.
    if (check && pending) {
      const drifted = report.agentsMd === "drifted" || report.claudeMd === "drifted" || report.modeSwitch === "drifted";
      console.error(
        drifted
          ? `plant: the planted footprint has DRIFTED from what this version plants — re-run pdlc:bootstrap, ` +
            `run plant.mjs with --diff to see what --force deletes, get consent, then re-plant with --force ` +
            `(keep project edits OUTSIDE the markers; the block is refreshed wholesale). See docs/releasing.md.`
          : `plant: the planted footprint is out of date — re-run pdlc:bootstrap to plant it (same command ` +
            `without --check; --force only after running --diff on a drifted block). See docs/releasing.md.`,
      );
      process.exit(1);
    }
    if (report.missing.length) process.exit(1);
  }
}
