---
id: TASK-0177
title: 'explainer: keep swimlane connectors from crossing a box label'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-28T18:51:03Z'
updated_date: '2026-12-29T00:47:07Z'
field_updated_at:
  status: '2026-12-29T00:46:14.486Z'
  assignee: '2026-12-29T00:46:14.486Z'
  content: '2026-12-29T00:47:07.285Z'
labels: []
dependencies: []
ordinal: 202000
workflow_history:
  - at: '2026-12-28T18:51:04Z'
    status: To Do
  - at: '2026-12-29T00:46:14Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design follow-ups sweep (TASK-0172, PR 183). In a swimlanes diagram a connector line runs through the label of a box. The line reads as a strikethrough. Area: explainer/core/diagrams/swimlanes/render.mjs. Route each connector from box edge to box edge. Draw connectors behind the boxes, or end them at the box border. Proof page: the swimlanes example in explainer/core/diagrams/swimlanes/example.json.

Spec: specs/091-swimlane-connectors
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 No connector crosses the text of a box in the swimlanes example, in light and dark
- [ ] #2 A test covers a connector between two boxes in different lanes
- [ ] #3 All repo gates pass and the marketplace version rises
- [ ] #4 Spec phase: Phase 1: Reproduce
- [ ] #5 Spec phase: Phase 2: Fix
- [ ] #6 Spec phase: Phase 3: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/explainer-diagram-defects-runbook.md. Worktree .worktrees/task-0177, branch task-0177-swimlane-connectors.
<!-- SECTION:NOTES:END -->
