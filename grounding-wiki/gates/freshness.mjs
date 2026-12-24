// freshness.mjs — read-only staleness check for a code-grounded corpus (docs/corpus-spec.md).
//
// A note is STALE when any path in its `sources:` frontmatter changed after its
// `verified_against:` pin. Verified with git plumbing against the repo the corpus lives in.
// Also enforces the v2 token-economy budgets (capsule tier + note size) via
// ./capsules.mjs — hard once the corpus adopts CAPSULES.md, warn-only before.
// Never writes to disk (gates/ contract).
import { readFileSync, existsSync } from "node:fs";
import { join, isAbsolute, basename } from "node:path";
import { execFileSync } from "node:child_process";
import { parseFrontmatter, stripCode, extractWikilinks } from "../lib/markdown.mjs";
import { checkCapsuleTier, noteFiles } from "./capsules.mjs";
import { parsePinnedSource, classifyPins, currentSha } from "./pins.mjs";
// Import cycle: repin-window.mjs imports noteSources from here. ESM resolves it because every
// cross-module use is at call time, never at module evaluation — keep it that way.
import { resolveBase, baseExists, noteWindow } from "./repin-window.mjs";

function git(repoRoot, args) {
  return execFileSync("git", args, { cwd: repoRoot, encoding: "utf8" }).trim();
}

/** Is `sha` a real blob object (not a tree/commit, and not a dir digest that merely looks
 *  like one)? planFreshness's REVIEW fallback uses this to tell a diffable file pin from a
 *  dir pin, whose "sha" is a digest with no object to diff. */
function isBlobObject(repoRoot, sha) {
  try { return git(repoRoot, ["cat-file", "-t", sha]) === "blob"; } catch { return false; }
}

/**
 * Parse a `sources:` block list from raw frontmatter text. lib/markdown.mjs handles only
 * inline `[a, b]` arrays; corpus notes use YAML block lists for readability.
 */
export function parseSourcesBlock(text) {
  const m = /^---\s*\n([\s\S]*?)\n---/.exec((text || "").replace(/^﻿/, "").replace(/^\s+/, ""));
  if (!m) return [];
  const out = [];
  let inBlock = false;
  for (const line of m[1].split("\n")) {
    if (/^sources:\s*$/.test(line)) { inBlock = true; continue; }
    if (!inBlock) continue;
    const item = /^\s+-\s+(.+)$/.exec(line);
    if (item) { out.push(item[1].trim()); continue; }
    if (!/^\s/.test(line)) inBlock = false;
  }
  return out;
}

/**
 * A note's `sources:` paths — both sanctioned spellings, one truth: inline `sources: [a, b]`
 * arrays come from lib/markdown.mjs `parseFrontmatter` (already parsed on `fm`), YAML block
 * lists from parseSourcesBlock above. Aligning on parseFrontmatter for the inline form keeps
 * this from growing a second frontmatter dialect. Bare paths either way: a blob-pinned entry
 * (`path@<sha>`) is stripped to `path`, so every existing caller keeps working unchanged.
 */
export function noteSources(text, fm = parseFrontmatter(text)) {
  const raw = Array.isArray(fm?.sources) ? fm.sources : parseSourcesBlock(text);
  return raw.map((s) => parsePinnedSource(s).path);
}

/** A note's raw (unsplit) `sources:` entries — same two spellings as noteSources, without
 *  stripping pins. Callers that need to tell blob-pinned from legacy use this with
 *  classifyPins/notePins. */
export function rawNoteSources(text, fm = parseFrontmatter(text)) {
  return Array.isArray(fm?.sources) ? fm.sources : parseSourcesBlock(text);
}

/** Does this corpus still have any legacy (verified_against) notes? Cheap pre-check for
 *  run-gates.mjs's shallow-clone problem (R2): that problem applies only to legacy pins —
 *  an all-blob-pinned corpus needs no history at all, so a shallow clone is never its fault. */
export function corpusHasLegacyPins(repoRoot, corpusDir = "docs/wiki") {
  const dir = isAbsolute(corpusDir) ? corpusDir : join(repoRoot, corpusDir);
  if (!existsSync(join(dir, "INDEX.md"))) return false;
  for (const file of noteFiles(dir)) {
    const text = readFileSync(join(dir, file), "utf8");
    const fm = parseFrontmatter(text);
    if (fm && classifyPins(rawNoteSources(text, fm)).kind === "legacy") return true;
  }
  return false;
}

/**
 * Check every note in a corpus for staleness against the repo's git history.
 * corpusDir is relative to repoRoot unless absolute. Returns { fails, warns, checked, stale };
 * fails non-empty ⇒ the corpus is stale (or malformed) and the gate should block. `stale` lists
 * every STALE note's corpus-relative path, under either scope.
 *
 * scope "full" (default) fails every STALE note. scope "pr" fails only STALE notes inside the
 * repin window (./repin-window.mjs) against `base`; outside ones — drift inherited from base —
 * become warns. An unresolvable base fails closed. Non-STALE failures fail under both scopes.
 * Fan-out: a source listed in more than `fanoutMax` notes warns (never fails); notes with
 * `fanout_exempt: <reason>` frontmatter are not counted (decision D29).
 */
export function validateFreshness(repoRoot, corpusDir = "docs/wiki", { scope = "full", base, fanoutMax = 2 } = {}) {
  const fails = [];
  const warns = [];
  const stale = [];
  const staleNotes = []; // { rel, line, pin, sources } — pr scope re-judges these
  const fanout = new Map(); // source path → notes listing it
  const dir = isAbsolute(corpusDir) ? corpusDir : join(repoRoot, corpusDir);

  if (!existsSync(join(dir, "INDEX.md"))) {
    return { fails: [`not a corpus: ${join(dir, "INDEX.md")} missing`], warns, checked: 0, stale };
  }

  const files = noteFiles(dir); // INDEX.md and the generated CAPSULES.md are not notes
  const names = new Set(files.map((f) => basename(f, ".md")));
  let checked = 0;

  let legacyCount = 0;

  for (const file of files) {
    const rel = `${corpusDir}/${file}`;
    const text = readFileSync(join(dir, file), "utf8");
    const fm = parseFrontmatter(text);
    checked++;

    if (!fm) { fails.push(`${rel}: no frontmatter — not a corpus note`); continue; }

    const rawSources = rawNoteSources(text, fm);
    const pinInfo = classifyPins(rawSources);

    if (pinInfo.kind === "mixed") {
      fails.push(`${rel}: sources mix blob pins (path@sha) and legacy bare paths — malformed`);
      continue;
    }

    if (pinInfo.kind === "blob") {
      // Blob-pinned note (R1/R2): content pins, no commit history read — survives a squash
      // merge and a shallow clone. No verified_against is expected or consulted.
      const sources = pinInfo.pins.map((p) => p.path);
      if (!fm.fanout_exempt)
        for (const s of sources) fanout.set(s, [...(fanout.get(s) || []), file]);

      const missing = pinInfo.pins.filter((p) => !existsSync(join(repoRoot, p.path)));
      for (const p of missing)
        fails.push(`${rel}: source missing from the working tree: ${p.path} — renamed, deleted, or a typo; fix the note's sources`);

      const present = pinInfo.pins.filter((p) => !missing.includes(p));
      const changedPaths = present.filter((p) => currentSha(repoRoot, p.path) !== p.sha);
      if (changedPaths.length) {
        stale.push(rel);
        const line = `${rel}: STALE — content changed for ${changedPaths.map((p) => p.path).join(", ")}`;
        if (scope === "pr") staleNotes.push({ rel, line, kind: "blob", pins: changedPaths });
        else fails.push(line);
      }

      for (const link of extractWikilinks(stripCode(text))) {
        if (!names.has(link)) warns.push(`${rel}: [[${link}]] does not resolve to a sibling note`);
      }
      continue;
    }

    // Legacy (commit-pinned) note — today's path, unchanged.
    legacyCount++;
    const pin = fm.verified_against;
    if (!pin) { fails.push(`${rel}: no verified_against pin`); continue; }
    try {
      git(repoRoot, ["cat-file", "-e", `${pin}^{commit}`]);
    } catch {
      fails.push(`${rel}: pin ${pin} is not a known commit`);
      continue;
    }

    const sources = noteSources(text, fm);
    if (!fm.fanout_exempt)
      for (const s of sources) fanout.set(s, [...(fanout.get(s) || []), file]);
    if (sources.length === 0) {
      warns.push(`${rel}: no sources listed — staleness is unverifiable`);
    } else {
      // A source path absent from the working tree is vanished proof, not freshness: git log
      // over a nonexistent pathspec is silently empty, which would report FRESH forever.
      for (const s of sources.filter((s) => !existsSync(join(repoRoot, s))))
        fails.push(`${rel}: source missing from the working tree: ${s} — renamed, deleted, or a typo; fix the note's sources`);
      let changed = "";
      try {
        changed = git(repoRoot, ["log", "--oneline", `${pin}..HEAD`, "--", ...sources]);
      } catch (e) {
        fails.push(`${rel}: git log failed for its sources (${String(e).split("\n")[0]})`);
        continue;
      }
      if (changed) {
        const lines = changed.split("\n");
        const line = `${rel}: STALE — sources changed since ${pin.slice(0, 12)} (${lines.length} commit(s), e.g. ${lines[0]})`;
        stale.push(rel);
        if (scope === "pr") staleNotes.push({ rel, line, pin, sources });
        else fails.push(line);
      }
    }

    for (const link of extractWikilinks(stripCode(text))) {
      if (!names.has(link)) warns.push(`${rel}: [[${link}]] does not resolve to a sibling note`);
    }
  }

  if (legacyCount > 0)
    warns.push(`${legacyCount} notes use legacy commit pins — run grounding-wiki/scripts/migrate-pins.mjs before the first squash merge`);

  if (scope === "pr" && staleNotes.length) {
    const b = resolveBase({ base });
    if (!baseExists(repoRoot, b)) {
      fails.push(...staleNotes.map((n) => n.line));
      fails.push(`wiki-freshness scope=pr: base ref ${b} does not resolve — cannot prove drift is inherited; fetch the base branch (actions/checkout fetch-depth: 0)`);
    } else {
      for (const n of staleNotes) {
        const w = n.kind === "blob"
          ? noteWindow(repoRoot, { pins: n.pins, base: b })
          : noteWindow(repoRoot, { pin: n.pin, sources: n.sources, base: b });
        if (w.inside) fails.push(n.line);
        else warns.push(`${n.rel}: STALE (inherited from ${b}, not this PR) — ${n.line.split("STALE — ")[1]}`);
      }
    }
  }

  for (const [s, notes] of fanout)
    if (notes.length > fanoutMax)
      warns.push(`source ${s} is listed in ${notes.length} notes (max ${fanoutMax}): ${notes.join(", ")} — narrow sources to one owning note, or add fanout_exempt: <reason> (decision D29)`);

  // v2 token-economy budgets (capsule ≤500 chars, body ≤8,000 chars, CAPSULES.md currency):
  // FAILs once the corpus has adopted CAPSULES.md, WARN-only notices before.
  const tier = checkCapsuleTier(repoRoot, corpusDir);
  fails.push(...tier.fails);
  warns.push(...tier.warns);

  return { fails, warns, checked, stale };
}

/* ── plan: classify stale notes into computed re-pins vs review work ───── */

// The ONE provably-safe diff class. A changed line is a lockstep version stamp when it is a
// version key ("version": "1.2.3" / version: 1.2.3) or an npm-style pin (@scope/name@1.2.3).
const STAMP_LINE = /(["']?version["']?\s*[:=]\s*["']?\d+\.\d+\.\d+)|(@[\w.-]+\/[\w.-]+@\d+\.\d+\.\d+)/;
const SEMVER = /\d+\.\d+\.\d+/;

/**
 * Pure classifier. `changedLines` are the +/- content lines of the diff over a note's
 * sources since its pin; `noteBody` is the note's full text. RE-PIN-ONLY iff every changed
 * line is a version stamp AND the note quotes no semver literal anywhere (a note that names
 * versions may claim the very number that just changed). Anything else — including an empty
 * diff we couldn't read — defaults to NEEDS-REVIEW: a pin is a verification claim, and the
 * planner must never make one it can't prove.
 */
export function classifyNote(changedLines, noteBody) {
  if (!changedLines.length) return { cls: "REVIEW", reason: "diff could not be read — verify by hand" };
  if (!changedLines.every((l) => STAMP_LINE.test(l)))
    return { cls: "REVIEW", reason: "sources changed beyond version stamps — re-verify the prose against the diff" };
  // Raw body, deliberately: notes quote versions in backticks (`0.6.3`), which stripCode
  // would hide — and hiding them would flip the classification in the UNSAFE direction.
  if (SEMVER.test(String(noteBody ?? "")))
    return { cls: "REVIEW", reason: "stamp-only diff, but the note quotes version literals — update them, then re-pin" };
  return { cls: "REPIN", reason: "version stamps only, and the note quotes no versions" };
}

/**
 * Plan the reconciliation of a stale corpus: for each stale note, the diff summary since its
 * pin and a classification. Read-only (gates/ contract) — the CLI prints, the wiki-update
 * skill executes. Returns { head, entries, problems }; a fresh corpus yields entries: [].
 * Notes that fail structurally (no pin, unknown pin) land in `problems` — plan doesn't
 * paper over what the freshness gate would reject.
 */
export function planFreshness(repoRoot, corpusDir = "docs/wiki") {
  const entries = [];
  const problems = [];
  const dir = isAbsolute(corpusDir) ? corpusDir : join(repoRoot, corpusDir);
  if (!existsSync(join(dir, "INDEX.md"))) return { head: "", entries, problems: [`not a corpus: ${join(dir, "INDEX.md")} missing`] };
  const head = git(repoRoot, ["rev-parse", "HEAD"]);

  for (const file of noteFiles(dir)) {
    const rel = `${corpusDir}/${file}`;
    const text = readFileSync(join(dir, file), "utf8");
    const fm = parseFrontmatter(text);
    if (!fm) { problems.push(`${rel}: no frontmatter — not a corpus note`); continue; }

    const pinInfo = classifyPins(rawNoteSources(text, fm));
    if (pinInfo.kind === "mixed") {
      problems.push(`${rel}: sources mix blob pins (path@sha) and legacy bare paths — malformed`);
      continue;
    }
    if (pinInfo.kind === "blob") {
      const missing = pinInfo.pins.filter((p) => !existsSync(join(repoRoot, p.path)));
      if (missing.length) {
        problems.push(`${rel}: source missing from the working tree: ${missing.map((p) => p.path).join(", ")} — fix the note's sources first`);
        continue;
      }
      const changed = pinInfo.pins
        .map((p) => ({ ...p, curSha: currentSha(repoRoot, p.path) }))
        .filter((p) => p.curSha !== p.sha);
      if (!changed.length) continue; // fresh

      // The ONE provably-safe blob diff class: every changed source is a FILE (not a dir —
      // its "sha" is a digest, not a real blob, so there's no single object to diff) whose
      // pinned blob is still in the object store (not fallen out via gc or a shallow clone).
      // Anything else defaults to REVIEW rather than guess (R5).
      const diffable = changed.every((p) => isBlobObject(repoRoot, p.sha));
      if (!diffable) {
        entries.push({
          note: rel, absPath: join(dir, file), pin: null, head, commits: changed.length, files: [],
          cls: "REVIEW", reason: "pinned content unreachable — re-verify in full",
        });
        continue;
      }
      // Pinned blob versus working-tree file. Never name p.curSha: uncommitted content has no
      // object in the store (git says "bad object"), and plan must not write one.
      const files = changed.map((p) => {
        const numstat = git(repoRoot, ["diff", "--numstat", p.sha, "--", p.path]);
        const [plus, minus] = numstat ? numstat.split("\t") : ["0", "0"];
        return { path: p.path, plus: +plus || 0, minus: +minus || 0 };
      });
      const changedLines = changed.flatMap((p) =>
        git(repoRoot, ["diff", "-U0", p.sha, "--", p.path])
          .split("\n")
          .filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---)/.test(l))
          .map((l) => l.slice(1))
          .filter((l) => l.trim() !== ""));
      entries.push({ note: rel, absPath: join(dir, file), pin: null, head, commits: changed.length, files, ...classifyNote(changedLines, text) });
      continue;
    }

    // Legacy (commit-pinned) note — today's path, unchanged.
    const pin = fm?.verified_against;
    if (!pin) { problems.push(`${rel}: no verified_against pin`); continue; }
    try { git(repoRoot, ["cat-file", "-e", `${pin}^{commit}`]); }
    catch { problems.push(`${rel}: pin ${pin} is not a known commit`); continue; }
    const sources = noteSources(text, fm);
    if (!sources.length) continue; // unverifiable — the freshness gate already warns
    const missing = sources.filter((s) => !existsSync(join(repoRoot, s)));
    if (missing.length) {
      // The freshness gate blocks on these; plan doesn't paper over them with a re-pin.
      problems.push(`${rel}: source missing from the working tree: ${missing.join(", ")} — fix the note's sources first`);
      continue;
    }

    const log = git(repoRoot, ["log", "--oneline", `${pin}..HEAD`, "--", ...sources]);
    if (!log) continue; // fresh
    const commits = log.split("\n").length;
    const files = git(repoRoot, ["diff", "--numstat", `${pin}..HEAD`, "--", ...sources])
      .split("\n").filter(Boolean)
      .map((l) => { const [plus, minus, path] = l.split("\t"); return { path, plus: +plus || 0, minus: +minus || 0 }; });
    const changedLines = git(repoRoot, ["diff", "-U0", `${pin}..HEAD`, "--", ...sources])
      .split("\n")
      .filter((l) => (/^[+-]/.test(l) && !/^(\+\+\+|---)/.test(l)))
      .map((l) => l.slice(1))
      .filter((l) => l.trim() !== "");
    entries.push({ note: rel, absPath: join(dir, file), pin, head, commits, files, ...classifyNote(changedLines, text) });
  }
  return { head, entries, problems };
}
