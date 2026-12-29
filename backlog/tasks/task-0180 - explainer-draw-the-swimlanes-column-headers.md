---
id: TASK-0180
title: 'explainer: draw the swimlanes column headers'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-29T01:43:43Z'
updated_date: '2026-12-29T02:33:53Z'
field_updated_at:
  status: '2026-12-29T02:33:19.425Z'
  assignee: '2026-12-29T02:33:19.425Z'
  content: '2026-12-29T02:33:53.677Z'
labels: []
dependencies: []
ordinal: 205000
workflow_history:
  - at: '2026-12-29T01:43:44Z'
    status: To Do
  - at: '2026-12-29T02:33:19Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the explainer diagram defects sweep (TASK-0177, PR 187). The swimlanes renderer wraps and measures each column label and reserves the header band. It never draws the label. The reader sees lanes with no column names. Area: explainer/core/diagrams/swimlanes/render.mjs. Draw each column label centred over its column, in the reserved header band. Proof page: the swimlanes example in explainer/core/diagrams/swimlanes/example.json.

Spec: specs/093-swimlanes-headers
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Each column label of the swimlanes example shows over its column, in light and dark
- [ ] #2 No header text is under 12px and each header text pair reaches 4.5:1
- [ ] #3 A test asserts that the output holds each column label
- [ ] #4 All repo gates pass and the marketplace version rises
- [ ] #5 Spec phase: Phase 1: Reproduce
- [ ] #6 Spec phase: Phase 2: Fix
- [ ] #7 Spec phase: Phase 3: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/swimlanes-followups-runbook.md. Worktree .worktrees/task-0180, branch task-0180-swimlanes-headers.
<!-- SECTION:NOTES:END -->
