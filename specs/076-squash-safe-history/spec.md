# 076 squash-safe history: spec

**Board task:** TASK-0149. **Supersedes:** the merge-only rule of TASK-57 (spec 018). **Decided:** operator, 2026-11-30.

## Problem
Wiki notes pin `verified_against: <commit sha>`. Squash, rebase and force-push orphan that commit, so the
freshness gate fails with "pin is not a known commit". Doctrine therefore forbids squash merges. Main holds
~1,600 commits; ~30 of the last 40 are board, sweep-log or re-pin commits. Backlog `auto_commit: true` adds one
commit per board edit.

## Design decision: pin content, not history
A git blob sha is `sha1("blob <size>\0" + bytes)`. It names file content, not a commit. Any checkout can
recompute it with `git hash-object <path>`. Squash keeps the final bytes, so it keeps the blob sha.

## Requirements
- **R1 Pin format (AC1).** A blob-pinned note lists each source as `<path>@<40-hex sha>` in `sources:`.
  - The sha after the last `@` is the pin. The path is everything before it.
  - A blob-pinned note has no `verified_against:` key.
  - For a file source, the sha is `git hash-object <path>` of the working-tree file.
  - For a directory source, the sha is the **dir digest**: sha1 over the lines `<blob> <path>\n`, sorted by
    path, for every file under the directory. At a commit, list files with `git ls-tree -r <commit> -- <dir>`.
    In the working tree, list files with `git ls-files -co --exclude-standard -- <dir>`. An added or removed
    file changes the digest.
  - `noteSources()` returns bare paths for both formats, so existing callers keep working. Add `notePins()`
    returning `[{ path, sha }]`, or `null` for a legacy note.
- **R2 Freshness for blob pins (AC1).** A blob-pinned note is STALE when any source's current sha differs
  from its pin. The check reads no history. It passes after a squash merge and in a shallow clone.
  - A missing source still fails, as today.
  - `scripts/run-gates.mjs` drops the shallow-clone problem when no note in the corpus is legacy.
- **R3 Legacy pins (AC2).** A note with `verified_against:` and bare paths keeps today's commit logic
  unchanged. The gate adds one warning per corpus:
  `N notes use legacy commit pins — run grounding-wiki/scripts/migrate-pins.mjs before the first squash merge`.
  A note mixing both forms fails as malformed.
- **R4 Migration (AC3).** `grounding-wiki/scripts/migrate-pins.mjs [--check] [repoRoot] [corpusDir]`.
  - For each legacy note, compute each source's sha **at the pinned commit**: `git rev-parse <pin>:<path>`
    for files, the dir digest at `<pin>` for directories. Write `path@sha` entries and delete
    `verified_against:`. A note stale before migration is stale after.
  - A note whose pin is not a known commit, or whose source is absent at the pin, is left unchanged and
    reported as "re-verify by hand". The script exits 1 when any note is reported.
  - `--check` writes nothing. It exits 1 and prints the count when legacy notes exist, else exits 0.
  - Rerunning on a migrated corpus is a no-op.
- **R5 Repin and plan (AC4).**
  - `repin.mjs <note-path>` rewrites every source to its current sha and removes `verified_against:`. The old
    `<note> <hash>` form stays accepted for legacy notes during the transition.
  - `planFreshness` classifies blob-pinned stale notes from `git diff <pinned-blob> <HEAD-blob>` per stale
    file. When a pinned blob is not in the object store, or the source is a directory, the entry is REVIEW
    with reason "pinned content unreachable — re-verify in full". It never guesses REPIN.
  - `cli.mjs plan` emits the new one-argument repin command for blob-pinned notes.
- **R6 PR window for blob pins (AC1).** In `repin-window.mjs`, a stale blob-pinned note is **inside** the
  window when every stale source's sha at `<base>:<path>` equals its pin. That means the base still has the
  pinned content, so this branch changed it. Otherwise it is **outside**. An unresolvable base fails closed,
  as today. `stop-docs.mjs` and `scope: pr` both get this through the existing window API.
- **R7 Explainer mirror (AC1).** `explainer/gates/check.mjs` `runWikiFresh` mirrors R1–R3 for cited notes
  without importing grounding-wiki code.
- **R8 Detection (AC6).** `wiki-update` and `wiki-build` SKILL.md gain a first step: run
  `migrate-pins.mjs --check`; when it exits 1, tell the operator and offer to migrate before anything else.
  `pdlc:bootstrap` SKILL.md runs the same check on re-runs and reports it. `wiki-build` writes blob pins for
  new notes.
- **R9 Doctrine (AC7).** Edit each place to say the same thing:
  - **Merging:** squash-merge a TASK's PR once the repo's corpus is on blob pins (`migrate-pins.mjs --check`
    exits 0). Until then, merge with merge commits.
  - **Commits:** commit often on the task branch. Main gets one squash commit per TASK, titled `TASK-x: …`.
  - **Board:** board edits for a task ride that task's branch, including notes, AC ticks, dispatch lines
    and Done. Edits not tied to a task (new cards, triage, sweep logs) land in one batched `board: sync`
    commit per session or sweep. Main's board lags open branches by design. Gates judge board state on the
    PR branch, never on main against a branch.
  - **Places:** `AGENTS.md` (repo flow section), `pdlc/templates/AGENTS.md` (two-track landing),
    `pdlc/skills/sweep/SKILL.md` and `templates/runbook.md` (concurrency doctrine, merge steps),
    `docs/corpus-spec.md` (code dialect, freshness semantics), `docs/consuming-gates.md` (shallow-clone note),
    `docs/releasing.md` if it assumes merge commits.
  - Verify that the spec-bridge gate never compares main's board to a branch. Report the finding in the task
    notes. Change the gate only if it does.
- **R10 This repo (AC8).** Run the migration on `docs/wiki`. Set Backlog `auto_commit` to false with
  `backlog config set auto_commit false`.
- **R11 Tests (AC1–AC5).** Real-git fixtures cover:
  - a blob-pinned note fresh, stale, and fresh again after a squash merge whose branch commits are deleted;
  - a shallow clone (`git clone --depth 1`) passing;
  - a dir source going stale on an added file and on a removed file;
  - legacy notes still checked, the migration warning, and a mixed note failing;
  - migration: fresh stays fresh, stale stays stale, orphaned pin reported, rerun no-op, `--check` codes;
  - repin, plan REVIEW fallback on an unreachable blob, and the window inside/outside for blob pins.
- **R12 Release (AC9).** Bump the marketplace minor version (1.2.0) and each edited skill's `version:`, per
  `docs/releasing.md`. Re-ground the wiki.

## Out of scope
Changing GitHub repo merge settings (operator action). Rewriting existing main history.
