// pins.mjs — blob-content pins (spec 076): name file/dir content, not history, so a note's
// freshness survives a squash merge and a shallow clone.
//
// A blob sha is sha1("blob <size>\0" + bytes) — it names content, not a commit. Any checkout
// can recompute it. A note's `sources:` entry `path@<40-hex sha>` pins that content; a bare
// `path` is the legacy (commit-pinned) spelling. Read-only (gates/ contract): every function
// here reads git plumbing, never writes.
import { statSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

const SHA_RE = /^[0-9a-f]{40}$/;

function git(repoRoot, args) {
  return execFileSync("git", args, { cwd: repoRoot, encoding: "utf8" }).trim();
}

/**
 * Split a raw `sources:` entry on its LAST "@". The suffix counts as a pin only when it is a
 * full 40-hex sha — anything else (no "@", or a non-sha suffix, e.g. an "@" inside a path)
 * leaves the whole string as a bare legacy path, never a parse error.
 */
export function parsePinnedSource(raw) {
  const i = raw.lastIndexOf("@");
  if (i === -1) return { path: raw, sha: null };
  const sha = raw.slice(i + 1);
  return SHA_RE.test(sha) ? { path: raw.slice(0, i), sha } : { path: raw, sha: null };
}

/**
 * Classify a note's raw (unsplit) source entries: "blob" when every entry carries a pin,
 * "legacy" when none do (today's bare-path, verified_against-pinned form), "mixed" when some
 * do and some don't (malformed — callers fail this), "none" when there are no sources.
 */
export function classifyPins(rawSources) {
  if (!rawSources.length) return { kind: "none", pins: [] };
  const pins = rawSources.map(parsePinnedSource);
  const n = pins.filter((p) => p.sha).length;
  if (n === rawSources.length) return { kind: "blob", pins };
  if (n === 0) return { kind: "legacy", pins };
  return { kind: "mixed", pins };
}

/** [{ path, sha }] for a fully blob-pinned note; null for anything else (legacy, mixed, or no
 *  sources — callers that must tell those apart use classifyPins directly). */
export function notePins(rawSources) {
  const c = classifyPins(rawSources);
  return c.kind === "blob" ? c.pins : null;
}

/** sha1 over `<blob> <path>\n` lines, sorted by path, for a directory's tracked files — the
 *  "dir digest" (R1): an added or removed file changes it, same as a changed file's own sha. */
function dirDigest(entries) {
  const sorted = [...entries].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return createHash("sha1").update(sorted.map((e) => `${e.sha} ${e.path}\n`).join("")).digest("hex");
}

function isDirWorkingTree(repoRoot, path) {
  try { return statSync(join(repoRoot, path)).isDirectory(); } catch { return false; }
}

/** "blob" | "tree" | null (doesn't exist at rev) for `path` at `rev`. */
function kindAt(repoRoot, rev, path) {
  try { return git(repoRoot, ["cat-file", "-t", `${rev}:${path}`]); } catch { return null; }
}

/**
 * The content sha of a working-tree file or directory: `git hash-object` for a file, the dir
 * digest (via `git ls-files -co --exclude-standard`, i.e. tracked + untracked-but-not-ignored)
 * for a directory. Throws if `path` doesn't exist — callers check existence first.
 */
export function currentSha(repoRoot, path) {
  if (isDirWorkingTree(repoRoot, path)) {
    const files = git(repoRoot, ["ls-files", "-co", "--exclude-standard", "--", path]).split("\n").filter(Boolean);
    const entries = files.map((p) => ({ path: p, sha: git(repoRoot, ["hash-object", p]) }));
    return dirDigest(entries);
  }
  return git(repoRoot, ["hash-object", path]);
}

/**
 * The content sha of `path` AT `rev`: `git rev-parse rev:path` for a file, the dir digest
 * (via `git ls-tree -r rev -- path`) for a directory. Throws when `path` doesn't exist at
 * `rev` — callers (migrate-pins, plan, repin-window) catch this and report rather than guess.
 */
export function shaAt(repoRoot, rev, path) {
  const kind = kindAt(repoRoot, rev, path);
  if (kind === "tree") {
    const out = git(repoRoot, ["ls-tree", "-r", rev, "--", path]);
    const entries = out ? out.split("\n").filter(Boolean).map((line) => {
      const m = /^\S+\s+\S+\s+(\S+)\t(.+)$/.exec(line);
      return { path: m[2], sha: m[1] };
    }) : [];
    return dirDigest(entries);
  }
  if (kind === "blob") return git(repoRoot, ["rev-parse", `${rev}:${path}`]);
  throw new Error(`${path} not found at ${rev}`);
}

/** Is `sha` a blob reachable in this repo's object store? Used to decide the REVIEW fallback
 *  for a blob pin whose content fell out of the store (gc, shallow clone). */
export function blobReachable(repoRoot, sha) {
  try { git(repoRoot, ["cat-file", "-e", `${sha}^{blob}`]); return true; } catch { return false; }
}
