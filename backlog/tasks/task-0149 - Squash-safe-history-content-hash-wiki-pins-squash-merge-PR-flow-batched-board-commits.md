---
id: TASK-0149
title: >-
  Squash-safe history: content-hash wiki pins, squash-merge PR flow, batched
  board commits
status: In Progress
assignee:
  - '@claude'
created_date: '2026-11-30T19:39:00Z'
updated_date: '2026-11-30T20:51:00Z'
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
- [ ] #1 Freshness gate accepts per-source blob-sha pins and passes after a squash merge and in a shallow clone; covered by tests
- [ ] #2 Freshness gate still accepts legacy verified_against pins and warns that the corpus needs migration
- [ ] #3 A migration script converts every legacy note to blob pins read at its pinned commit; a note stale before migration is stale after; orphaned pins are reported for re-verification, not guessed
- [ ] #4 repin and wiki-update write blob pins and show the diff from the pinned blob, falling back to full re-verify when the blob is unreachable
- [ ] #5 Glob or directory sources pin every matched file, so an added or removed file makes the note stale
- [ ] #6 wiki-update, wiki-build, and pdlc:bootstrap detect a legacy corpus and prompt the operator to migrate before the first squash merge
- [ ] #7 Doctrine updated (AGENTS.md, planted PDLC block, sweep skill, docs): squash merge allowed after migration; commit-often applies to task branches; board edits ride the task branch or a batched board sync commit; board drift on main is expected and gates judge board state on the PR branch
- [ ] #8 This repo migrated: all notes on blob pins, backlog auto_commit off, merge-only rule removed
- [ ] #9 Versions bumped per docs/releasing.md and wiki re-grounded
- [ ] #10 Spec phase: Pin format and gate
- [ ] #11 Spec phase: Doctrine and detection
- [ ] #12 Spec phase: Migrate and release
- [ ] #13 Spec phase: Grounding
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
<!-- SECTION:NOTES:END -->
