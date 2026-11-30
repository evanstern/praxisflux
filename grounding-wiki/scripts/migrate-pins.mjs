#!/usr/bin/env node
// migrate-pins.mjs — convert a corpus's legacy (verified_against) notes to blob pins
// (spec 076 R4), so freshness survives a squash merge before the first one happens.
//
//   node migrate-pins.mjs [--check] [repoRoot] [corpusDir]
//
// For each legacy note, computes each source's content sha AT the pin (`shaAt`, not the
// working tree) and writes `path@sha`, dropping verified_against. A note already stale (its
// pinned commit disagreed with the working tree) stays stale after migration — the new pin
// still names the content the note was last verified against, nothing more. A note whose pin
// is not a known commit, or whose source is absent at the pin, is left byte-identical and
// reported as "re-verify by hand" — this script writes a pin only when it can prove the
// content it names. Already-blob-pinned and mixed notes are left alone (mixed is the
// freshness gate's malformed finding to report, not this script's to silently "fix").
//
// --check writes nothing: exits 1 and prints the legacy-note count when any exist, else 0.
// Exits 1 whenever any note is reported (migrated or not), so CI can block on it; a clean
// rerun over an already-migrated corpus is a no-op, exit 0.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, isAbsolute } from "node:path";
import { execFileSync } from "node:child_process";
import { runAsCli } from "../lib/cli.mjs";
import { parseFrontmatter } from "../lib/markdown.mjs";
import { rawNoteSources } from "../gates/freshness.mjs";
import { noteFiles } from "../gates/capsules.mjs";
import { parsePinnedSource, classifyPins, shaAt } from "../gates/pins.mjs";

function git(repoRoot, args) {
  return execFileSync("git", args, { cwd: repoRoot, encoding: "utf8" }).trim();
}

/** Rewrite a note's `sources:` block/inline list to `path@sha` entries, dropping
 *  verified_against. Mirrors repin.mjs's two source-list spellings. */
function rewrite(text, fm, pins) {
  const entry = (p) => `${p.path}@${p.sha}`;
  let out;
  if (Array.isArray(fm.sources)) {
    out = text.replace(/^sources:\s*\[[^\]]*\]\s*$/m, `sources: [${pins.map(entry).join(", ")}]`);
  } else {
    out = text.replace(/^sources:\s*\n(?:\s+-\s+.+\n?)+/m, `sources:\n${pins.map((p) => `  - ${entry(p)}`).join("\n")}\n`);
  }
  return out.replace(/^verified_against:.*\n/m, "");
}

/**
 * Migrate every legacy note in the corpus. Returns { migrated, skipped, reported } where
 * `reported` is [{ file, reason }] for notes left untouched because their pin or a source
 * couldn't be resolved at the pin — the "re-verify by hand" set. Never writes when
 * `dryRun` is true (the --check path).
 */
export function migratePins(repoRoot, corpusDir = "docs/wiki", { dryRun = false } = {}) {
  const dir = isAbsolute(corpusDir) ? corpusDir : join(repoRoot, corpusDir);
  const migrated = [];
  const skipped = [];
  const reported = [];

  for (const file of noteFiles(dir)) {
    const path = join(dir, file);
    const text = readFileSync(path, "utf8");
    const fm = parseFrontmatter(text);
    if (!fm) continue;

    const raw = rawNoteSources(text, fm);
    const kind = classifyPins(raw).kind;
    if (kind !== "legacy" || !fm.verified_against) { skipped.push(file); continue; }
    if (!raw.length) { skipped.push(file); continue; } // unverifiable — freshness already warns

    const pin = fm.verified_against;
    try {
      git(repoRoot, ["cat-file", "-e", `${pin}^{commit}`]);
    } catch {
      reported.push({ file, reason: `pin ${pin} is not a known commit` });
      continue;
    }

    const paths = raw.map((s) => parsePinnedSource(s).path);
    const pins = [];
    let bad = null;
    for (const p of paths) {
      try { pins.push({ path: p, sha: shaAt(repoRoot, pin, p) }); }
      catch { bad = p; break; }
    }
    if (bad) {
      reported.push({ file, reason: `source ${bad} absent at pin ${pin.slice(0, 12)}` });
      continue;
    }

    if (!dryRun) writeFileSync(path, rewrite(text, fm, pins));
    migrated.push(file);
  }

  return { migrated, skipped, reported };
}

if (runAsCli(import.meta.url)) {
  const args = process.argv.slice(2);
  const check = args.includes("--check");
  const rest = args.filter((a) => a !== "--check");
  const [root = ".", corpusDir = "docs/wiki"] = rest;
  if (!existsSync(join(isAbsolute(corpusDir) ? corpusDir : join(root, corpusDir), "INDEX.md"))) {
    console.error(`not a corpus: ${join(root, corpusDir)}/INDEX.md missing`);
    process.exit(2);
  }

  const { migrated, reported } = migratePins(root, corpusDir, { dryRun: check });
  if (check) {
    const legacyCount = migrated.length + reported.length;
    if (legacyCount > 0) {
      console.log(`${legacyCount} note(s) use legacy commit pins — run migrate-pins.mjs before the first squash merge`);
      process.exit(1);
    }
    console.log("OK: no legacy-pinned notes.");
    process.exit(0);
  }

  for (const f of migrated) console.log(`migrated: ${f}`);
  for (const { file, reason } of reported) console.log(`re-verify by hand: ${file} — ${reason}`);
  process.exit(reported.length ? 1 : 0);
}
