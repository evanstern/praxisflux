---
id: TASK-0183
title: >-
  pdlc: local-only planting can lose specs and board edits when a worktree is
  removed
status: To Do
assignee: []
created_date: '2026-12-30T03:27:23Z'
updated_date: '2026-12-30T03:27:44Z'
field_updated_at:
  content: '2026-12-30T03:27:44.709Z'
labels:
  - pdlc
  - downstream-bug-find
dependencies: []
references:
  - specs/060-local-only-planting
  - pdlc/skills/sweep/SKILL.md
  - pdlc/templates/AGENTS.md
ordinal: 208000
workflow_history:
  - at: '2026-12-30T03:27:25Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Follow-up to TASK-116 (spec 060). Found 2026-12-29 while bootstrapping a guest repo with pdlc 2.4.12, --local-only, backlog, spec-kit and root-guard.

Problem: local-only mode lists the PDLC files in .git/info/exclude. That has three effects on worktrees. (1) A new worktree has no board, specs, docs/wiki or CLAUDE.md. (2) PDLC files written in a worktree never join a commit, a PR or a merge. (3) git worktree remove does not count ignored files, so it deletes them with no warning and no --force.

Evidence: in a scratch repo with /specs/[0-9]*/ in .git/info/exclude, specs/001-a/spec.md was written in a linked worktree. git status --porcelain printed nothing. git worktree remove exited 0 and the spec was gone.

Conflict with the doctrine: the planted backlog block says board edits ride the task's own branch and gates judge board state on the PR branch. pdlc:sweep cuts a worktree per task, authors the spec on that branch, and removes the worktree after merge, so following it as written in local-only mode loses the spec. Neither the planted block nor the sweep skill has a local-only branch. Local-only state also has no remote copy, so git clean -fdx at the root deletes all of it.

Stopgap in the affected repo: prose reminders in its untracked CLAUDE.md. Prose does not enforce anything, and a session opened directly in a worktree does not load that file.

Options to weigh, none chosen: keep board and specs at the root only, with a local-only variant of the planted block and the sweep steps; a check before worktree removal that lists ignored PDLC files; a PreToolUse guard on git worktree remove; shared storage outside the worktrees; a backup path for local-only state.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The operator chooses where board, spec and wiki state lives in local-only mode, and the decision is recorded with its rationale
- [ ] #2 In local-only mode the planted grounding does not tell a session to commit board edits on the task branch
- [ ] #3 pdlc:sweep states how local-only specs and board edits are written, read by implementers, and kept through worktree cleanup
- [ ] #4 Removing a worktree that holds ignored PDLC files cannot lose them silently, and a test proves it
- [ ] #5 Bootstrap tells the operator that local-only state has no remote copy
<!-- AC:END -->
