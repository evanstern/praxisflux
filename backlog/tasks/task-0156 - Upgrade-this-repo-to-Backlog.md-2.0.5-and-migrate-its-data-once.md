---
id: TASK-0156
title: Upgrade this repo to Backlog.md 2.0.5 and migrate its data once
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-22T19:02:00Z'
updated_date: '2026-12-23T03:23:00Z'
labels:
  - docs
  - dogfood
dependencies:
  - TASK-0155
references:
  - docs/design/backlog-2.0-adoption.md
priority: medium
type: chore
ordinal: 182000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The first 2.x command, even `backlog instructions overview`, rewrites tracked files, and the binary is shared by every worktree. An unplanned upgrade would dirty the root checkout and every live lane. Follow the rollout order in the findings doc. The duplicate TASK-108 already makes `task list` and `search` exit 1, and its repair needs one hand rename that the operator must approve.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The operator approves the TASK-108 hand rename before it happens, and the new ID collides with no live branch
- [ ] #2 backlog doctor reports no duplicate IDs, and task list exits 0
- [ ] #3 The upgrade runs with no live sweep lane, and the data migration lands as one PR
- [ ] #4 AGENTS.md names only guides that exist in 2.0.5, inside and outside the marked Backlog block
- [ ] #5 Mirror check, bridge gate, plant check, check-docs and the test suite pass on the migrated repo
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Dispatch tier: sonnet for the AGENTS.md and wiki edits. The rename, upgrade and migration are operator-approved commands the orchestrator runs.

1. Claim on 1.55.3 and commit, so the pre-migration state is recoverable.
2. Rename the archived TASK-108 duplicate so its filename matches its ID. Operator approved the hand rename on 2026-12-23 and confirmed the other worktrees are idle.
3. Upgrade Homebrew backlog-md 1.55.3 to 2.0.5.
4. Run backlog doctor (it does not migrate), review the preview, then doctor --fix --yes. Confirm the new ID is free on every branch.
5. Run one task list to migrate. Review the full diff. Commit repair and migration.
6. Dispatch: AGENTS.md text outside the markers names only 2.0.5 guides; wiki re-pin.
7. Verify mirror, bridge, plant, check-docs, freshness and the test suite. One PR.
<!-- SECTION:PLAN:END -->
