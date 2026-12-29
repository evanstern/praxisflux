---
id: TASK-0181
title: 'explainer: keep rerouted swimlane connectors apart'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-29T01:43:44Z'
updated_date: '2026-12-29T02:45:39Z'
field_updated_at:
  status: '2026-12-29T02:44:02.372Z'
  assignee: '2026-12-29T02:44:02.372Z'
  content: '2026-12-29T02:45:39.241Z'
labels: []
dependencies: []
ordinal: 206000
workflow_history:
  - at: '2026-12-29T01:43:45Z'
    status: To Do
  - at: '2026-12-29T02:44:02Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the explainer diagram defects sweep (TASK-0177, PR 187). A swimlane connector that routes around a box follows the gap between rows and the gap between columns. Two rerouted connectors can use the same gap. Their lines then lie on top of each other and the reader cannot tell them apart. Area: explainer/core/diagrams/swimlanes/render.mjs. Give each connector in a shared gap its own track. Proof page: the second diagram in the TASK-0177 proof, with four connectors from one box.

Spec: specs/094-swimlane-tracks
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 No two connector segments overlap along their length in a diagram with four rerouted connectors
- [ ] #2 No connector crosses the text of a box
- [ ] #3 A test covers two rerouted connectors that share one gap
- [ ] #4 All repo gates pass and the marketplace version rises
- [ ] #5 Spec phase: Phase 1: Reproduce
- [ ] #6 Spec phase: Phase 2: Fix
- [ ] #7 Spec phase: Phase 3: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/swimlanes-followups-runbook.md. Worktree .worktrees/task-0181, branch task-0181-swimlane-tracks.
<!-- SECTION:NOTES:END -->
