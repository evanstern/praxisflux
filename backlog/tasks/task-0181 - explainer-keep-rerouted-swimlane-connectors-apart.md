---
id: TASK-0181
title: 'explainer: keep rerouted swimlane connectors apart'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-29T01:43:44Z'
updated_date: '2026-12-29T02:52:05Z'
field_updated_at:
  status: '2026-12-29T02:52:05.175Z'
  assignee: '2026-12-29T02:44:02.372Z'
  content: '2026-12-29T02:52:05.175Z'
labels: []
dependencies: []
ordinal: 206000
workflow_history:
  - at: '2026-12-29T01:43:45Z'
    status: To Do
  - at: '2026-12-29T02:44:02Z'
    from: To Do
    status: In Progress
  - at: '2026-12-29T02:52:05Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5, 6, 7]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the explainer diagram defects sweep (TASK-0177, PR 187). A swimlane connector that routes around a box follows the gap between rows and the gap between columns. Two rerouted connectors can use the same gap. Their lines then lie on top of each other and the reader cannot tell them apart. Area: explainer/core/diagrams/swimlanes/render.mjs. Give each connector in a shared gap its own track. Proof page: the second diagram in the TASK-0177 proof, with four connectors from one box.

Spec: specs/094-swimlane-tracks
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 No two connector segments overlap along their length in a diagram with four rerouted connectors
- [x] #2 No connector crosses the text of a box
- [x] #3 A test covers two rerouted connectors that share one gap
- [x] #4 All repo gates pass and the marketplace version rises
- [x] #5 Spec phase: Phase 1: Reproduce
- [x] #6 Spec phase: Phase 2: Fix
- [x] #7 Spec phase: Phase 3: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/swimlanes-followups-runbook.md. Worktree .worktrees/task-0181, branch task-0181-swimlane-tracks.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Limit: two straight connectors on one line (A to B plus B to A) still overlap. Straight connectors were out of scope (spec 094 R5).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Every rerouted swimlane connector used the middle line of a gap and the middle point of a box edge, so rerouted connectors drew on top of each other. Each now gets its own track per gap (4px apart, in arrow order) and its own port per box edge. A row gap holds 3 tracks and a column gap holds 4; extra connectors share the last track. In the four-connector proof, 7 segment pairs overlapped before and 0 after. A diagram with one rerouted connector, and the example, give the same output as before. Version 2.4.11, explainer skill 0.1.9.
<!-- SECTION:FINAL_SUMMARY:END -->
