# Spec 080: wiki-update with blob pins

Task: TASK-0164. Status: signed off through the sweep runbook
(`docs/design/explorer-followups-runbook.md`, operator, 2026-12-24).

## Problem

1. `node grounding-wiki/gates/cli.mjs plan <root>` crashes with git "bad object" when a
   blob-pinned source has uncommitted changes. Cause, in `planFreshness`
   (`grounding-wiki/gates/freshness.mjs`): `currentSha` hashes the working-tree file, and
   the code then runs `git diff --numstat <pinned sha> <current sha>` and
   `git diff -U0 <pinned sha> <current sha>`. The current sha names content that is not
   in the object store, so git refuses it. Seen during TASK-0162, where notes are
   re-verified before the source edits are committed.
2. `grounding-wiki/skills/wiki-update/SKILL.md` step 3.1 tells the agent to run
   `git diff <pin>..HEAD -- <sources>`. A blob-pinned note has no commit pin, so the
   command has nothing to name.

## Requirements

- **R1 (card AC 1).** A test in `test/` builds a temporary repository with one corpus note
  that blob-pins a committed file, changes that file without committing, and calls
  `planFreshness`. On the current code the test fails with the "bad object" error. Commit
  the test first, or show the failing run in the task notes.
- **R2 (card AC 2).** `planFreshness` returns an entry for such a note and does not throw.
  The entry's `files` counts and its class are the same as when the same change is
  committed. A second test asserts that equality.
- **R3.** `plan` stays read-only. It writes no object to the object store (no
  `git hash-object -w`), no file, and no index change. A test asserts that
  `git count-objects -v` output is the same before and after the call.
- **R4.** The existing "pinned content unreachable" path (pinned blob missing from the
  object store) keeps its `REVIEW` result. Directory pins keep their current behaviour.
- **R5 (card AC 3).** `wiki-update/SKILL.md` step 3.1 describes the review diff in
  blob-pin terms: for each changed source, compare the pinned blob with the current file.
  Give the exact command the agent runs. The command must work for a source with
  uncommitted changes. The step no longer shows `git diff <pin>..HEAD`. Scan the rest of
  that file and `wiki-build/SKILL.md` for the same commit-pin command and correct it. A
  legacy note is migrated first (the skill's existing precondition), so no legacy variant
  of the command is needed.
- **R6 (card AC 4).** `test/install-path.test.mjs` is not changed. Its header comment is
  accurate history.
- **R7 (card AC 5).** Marketplace version 1.6.2 → 1.6.3; `wiki-update` skill version raised
  one patch step. All repo gates pass.

## Out of scope

- Legacy commit-pin planning (unchanged).
- `triage-offload.mjs` behaviour.
