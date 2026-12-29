---
id: TASK-0177
title: 'explainer: keep swimlane connectors from crossing a box label'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T18:51:03Z'
updated_date: '2026-12-29T00:58:26Z'
field_updated_at:
  status: '2026-12-29T00:58:26.730Z'
  assignee: '2026-12-29T00:46:14.486Z'
  content: '2026-12-29T00:58:26.730Z'
labels: []
dependencies: []
ordinal: 202000
workflow_history:
  - at: '2026-12-28T18:51:04Z'
    status: To Do
  - at: '2026-12-29T00:46:14Z'
    from: To Do
    status: In Progress
  - at: '2026-12-29T00:58:26Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5, 6]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design follow-ups sweep (TASK-0172, PR 183). In a swimlanes diagram a connector line runs through the label of a box. The line reads as a strikethrough. Area: explainer/core/diagrams/swimlanes/render.mjs. Route each connector from box edge to box edge. Draw connectors behind the boxes, or end them at the box border. Proof page: the swimlanes example in explainer/core/diagrams/swimlanes/example.json.

Spec: specs/091-swimlane-connectors
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 No connector crosses the text of a box in the swimlanes example, in light and dark
- [x] #2 A test covers a connector between two boxes in different lanes
- [x] #3 All repo gates pass and the marketplace version rises
- [x] #4 Spec phase: Phase 1: Reproduce
- [x] #5 Spec phase: Phase 2: Fix
- [x] #6 Spec phase: Phase 3: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/explainer-diagram-defects-runbook.md. Worktree .worktrees/task-0177, branch task-0177-swimlane-connectors.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Seen, not fixed: the swimlanes renderer measures its column headers and never draws them. Rerouted connectors can share a gap and overlap.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Swimlane connectors ran from box centre to box centre, on top of the boxes, so each line crossed two labels. A connector now runs from the border of its source box to the border of its target box. If the straight line would cross a third box, the connector follows the row gap and the column gap instead. All 7 proof connectors crossed a label before; none does after. Three tests cover different lanes, one lane, and a third box in the way. Version 2.4.8, explainer skill 0.1.6.
<!-- SECTION:FINAL_SUMMARY:END -->
