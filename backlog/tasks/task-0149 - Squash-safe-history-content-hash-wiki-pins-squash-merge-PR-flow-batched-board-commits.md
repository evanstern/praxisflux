---
id: TASK-0149
title: >-
  Squash-safe history: content-hash wiki pins, squash-merge PR flow, batched
  board commits
status: Done
assignee:
  - '@claude'
created_date: '2026-11-30T19:39:00Z'
updated_date: '2026-11-30T21:19:00Z'
labels:
  - grounding-wiki
  - pdlc
  - doctrine
dependencies: []
priority: high
ordinal: 176000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Main accumulates ~1,600 commits because doctrine forbids squash merges: wiki notes pin `verified_against: <commit sha>`, and squash/rebase orphans those commits, breaking the freshness gate (TASK-57 codified merge-over-rebase for this reason). Board auto-commits (backlog `auto_commit: true`) and per-slice commits add most of the remaining noise — ~30 of the last 40 main commits are board, sweep-log, or re-pin commits. Operator decision 2026-11-30: pin each source by its git blob sha (content hash, history-independent), allow squash merges once a repo has migrated, and land board edits on the task branch or in batched sync commits, accepting that main board state drifts behind branches. Migration must be deterministic (blob sha read at the legacy pin, `git rev-parse <pin>:<path>`, so stale stays stale) and must reach every pdlc-enabled repo: detected by the freshness gate, wiki-update/wiki-build, and pdlc:bootstrap, before that repo first squashes. Supersedes the merge-only rule from TASK-57.

Decision: decision-0003 (rationale in specs/076-squash-safe-history/spec.md)

Spec: specs/076-squash-safe-history
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Freshness gate accepts per-source blob-sha pins and passes after a squash merge and in a shallow clone; covered by tests
- [x] #2 Freshness gate still accepts legacy verified_against pins and warns that the corpus needs migration
- [x] #3 A migration script converts every legacy note to blob pins read at its pinned commit; a note stale before migration is stale after; orphaned pins are reported for re-verification, not guessed
- [x] #4 repin and wiki-update write blob pins and show the diff from the pinned blob, falling back to full re-verify when the blob is unreachable
- [x] #5 Glob or directory sources pin every matched file, so an added or removed file makes the note stale
- [x] #6 wiki-update, wiki-build, and pdlc:bootstrap detect a legacy corpus and prompt the operator to migrate before the first squash merge
- [x] #7 Doctrine updated (AGENTS.md, planted PDLC block, sweep skill, docs): squash merge allowed after migration; commit-often applies to task branches; board edits ride the task branch or a batched board sync commit; board drift on main is expected and gates judge board state on the PR branch
- [x] #8 This repo migrated: all notes on blob pins, backlog auto_commit off, merge-only rule removed
- [x] #9 Versions bumped per docs/releasing.md and wiki re-grounded
- [x] #10 Spec phase: Pin format and gate
- [x] #11 Spec phase: Doctrine and detection
- [x] #12 Spec phase: Migrate and release
- [x] #13 Spec phase: Grounding
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Spec 076 (spec/plan/tasks). Dispatch phases 1-3 to sonnet-implementer per tasks.md; orchestrator verifies, records dispatch lines, runs wiki-update (phase 4), opens PR.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Dispatch: tier=sonnet pinned=cc/claude-sonnet-5[1m] served=cc/claude-sonnet-5

Dispatch: tier=sonnet pinned=cc/claude-sonnet-5[1m] served=cc/claude-sonnet-5

spec-bridge finding (R9): checkBridge/boardLinks (spec-bridge/gates/bridge.mjs:708-781 via lib/board-mirror.mjs:423-448) reads backlog/tasks from the invoking checkout's working tree; it never compares main's board to a branch. No gate change needed.

Dispatch: tier=sonnet pinned=cc/claude-sonnet-5[1m] served=cc/claude-sonnet-5

Verification: node --test 1415/1415; freshness gate exit 0 on blob-pinned docs/wiki, including a depth-1 clone; migrate-pins --check exit 0; check-docs and sync-version --check green. Migration dry run kept the exact same 6 stale notes before and after.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Wiki notes now pin each source by git blob sha (`path@sha`), so freshness survives squash, rebase and shallow clones. Legacy `verified_against` notes still work and trigger a migration warning; grounding-wiki/scripts/migrate-pins.mjs converts them deterministically (sha read at the old pin, stale stays stale, orphaned pins reported). wiki-update, wiki-build and pdlc:bootstrap run the migration check first. Doctrine: squash-merge once migrated (merge commits until then); board edits ride the task branch, other board edits batch into one `board: sync` commit; main's board lags branches by design. This repo is migrated, backlog autoCommit is off, release 1.2.0. Risks: test/pdlc.test.mjs frozen template hash was reframed as a deliberate-bump snapshot; two notes gained size_budget_exempt. Operator action: enable squash merge in GitHub repo settings.
<!-- SECTION:FINAL_SUMMARY:END -->
