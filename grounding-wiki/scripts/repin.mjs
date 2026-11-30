#!/usr/bin/env node
// repin.mjs — the ONE writer in the wiki-plan loop: set a corpus note's pin.
//
//   node repin.mjs <note-path> <full-commit-hash>     legacy: set verified_against
//   node repin.mjs <note-path>                         blob (spec 076 R5): rewrite every
//                                                       source to its current content sha,
//                                                       drop verified_against
//
// Emitted by `gates/cli.mjs plan` (legacy two-arg for RE-PIN-ONLY notes; blob one-arg for
// blob-pinned notes — gates stay read-only; this script is the wiki analogue of the backlog
// CLI in spec-bridge's plan loop). A pin is a verification claim: the legacy form refuses
// anything but a full 40-char hash naming a real commit in the note's repo and an existing
// verified_against line; the blob form refuses a note with no sources, or any source missing
// from the working tree — no silent creation, no guessing.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { execFileSync } from "node:child_process";
import { runAsCli } from "../lib/cli.mjs";
import { parseFrontmatter } from "../lib/markdown.mjs";
import { rawNoteSources } from "../gates/freshness.mjs";
import { parsePinnedSource, currentSha } from "../gates/pins.mjs";

/** Refuse unless `hash` names a commit in the repo containing the note. Probes before any write. */
function assertCommitExists(notePath, hash) {
  const dir = dirname(notePath);
  try {
    execFileSync("git", ["-C", dir, "rev-parse", "--is-inside-work-tree"], { stdio: "ignore" });
  } catch {
    throw new Error(`note is not inside a git repo, cannot verify commit ${hash}: ${notePath}`);
  }
  try {
    execFileSync("git", ["-C", dir, "cat-file", "-e", `${hash}^{commit}`], { stdio: "ignore" });
  } catch {
    throw new Error(`commit does not exist in the corpus repo: ${hash}`);
  }
}

/** Set the note's verified_against to `hash`. Returns the old pin. Throws on anything odd. */
export function repin(notePath, hash) {
  if (!/^[0-9a-f]{40}$/.test(hash)) throw new Error(`not a full 40-char commit hash: ${hash}`);
  if (!existsSync(notePath)) throw new Error(`no such note: ${notePath}`);
  const text = readFileSync(notePath, "utf8");
  const m = text.match(/^verified_against:\s*(\S+)\s*$/m);
  if (!m) throw new Error(`${notePath} has no verified_against line to update`);
  assertCommitExists(notePath, hash);
  writeFileSync(notePath, text.replace(/^verified_against:.*$/m, `verified_against: ${hash}`));
  return m[1];
}

/** The repo containing `path`, as an absolute toplevel. Throws if it isn't inside a git repo. */
function repoRootOf(path) {
  try {
    return execFileSync("git", ["-C", dirname(path), "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
  } catch {
    throw new Error(`note is not inside a git repo: ${path}`);
  }
}

/**
 * One-arg form (spec 076 R5): rewrite every one of the note's sources to its CURRENT content
 * sha (`path@<sha>`) and drop verified_against — the blob-pin repin. Works whether the note
 * was legacy (bare paths) or already blob-pinned (refreshing stale pins); either way the
 * result has no verified_against and every source pinned to what's on disk right now.
 * Returns the new [{ path, sha }] pins. Refuses a note with no sources, or any source missing
 * from the working tree — never pins a guess.
 */
export function repinBlob(notePath) {
  if (!existsSync(notePath)) throw new Error(`no such note: ${notePath}`);
  const text = readFileSync(notePath, "utf8");
  const fm = parseFrontmatter(text);
  if (!fm) throw new Error(`${notePath}: no frontmatter — not a corpus note`);
  const raw = rawNoteSources(text, fm);
  if (!raw.length) throw new Error(`${notePath}: no sources listed — nothing to pin`);

  const repoRoot = repoRootOf(notePath);
  const paths = raw.map((s) => parsePinnedSource(s).path);
  const missing = paths.filter((p) => !existsSync(join(repoRoot, p)));
  if (missing.length) throw new Error(`${notePath}: source missing from the working tree: ${missing.join(", ")}`);

  const pins = paths.map((path) => ({ path, sha: currentSha(repoRoot, path) }));
  const entry = (p) => `${p.path}@${p.sha}`;
  let out;
  if (Array.isArray(fm.sources)) {
    out = text.replace(/^sources:\s*\[[^\]]*\]\s*$/m, `sources: [${pins.map(entry).join(", ")}]`);
  } else {
    out = text.replace(/^sources:\s*\n(?:\s+-\s+.+\n?)+/m, `sources:\n${pins.map((p) => `  - ${entry(p)}`).join("\n")}\n`);
  }
  out = out.replace(/^verified_against:.*\n/m, "");
  writeFileSync(notePath, out);
  return pins;
}

if (runAsCli(import.meta.url)) {
  const [notePath, hash] = process.argv.slice(2);
  if (!notePath) { console.error("usage: repin.mjs <note-path> [<full-commit-hash>]"); process.exit(2); }
  try {
    if (hash) {
      const old = repin(notePath, hash);
      console.log(`${notePath}: ${old.slice(0, 12)} → ${hash.slice(0, 12)}`);
    } else {
      const pins = repinBlob(notePath);
      console.log(`${notePath}: ${pins.map((p) => `${p.path}@${p.sha.slice(0, 12)}`).join(", ")}`);
    }
  } catch (e) {
    console.error(String(e.message || e));
    process.exit(1);
  }
}
