---
id: TASK-0178
title: 'explainer: stop the timeline from clipping its last label'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T18:51:04Z'
updated_date: '2026-12-29T00:43:50Z'
field_updated_at:
  status: '2026-12-29T00:43:50.505Z'
  assignee: '2026-12-29T00:30:40.820Z'
  content: '2026-12-29T00:43:50.505Z'
labels: []
dependencies: []
ordinal: 203000
workflow_history:
  - at: '2026-12-28T18:51:05Z'
    status: To Do
  - at: '2026-12-29T00:30:40Z'
    from: To Do
    status: In Progress
  - at: '2026-12-29T00:43:50Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5, 6]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design follow-ups sweep (TASK-0172, PR 183). The timeline diagram clips the label of its last event at the right edge of the view box. Area: explainer/core/diagrams/timeline/render.mjs. Make the view box wide enough for the widest label at each end. The defect is visible at 1280px wide and predates the max-width cap of TASK-0172.

Spec: specs/090-timeline-label-clip
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 No timeline label is clipped at 1280px or 375px wide
- [x] #2 A test covers a long label on the first and the last event
- [x] #3 All repo gates pass and the marketplace version rises
- [x] #4 Spec phase: Phase 1: Reproduce
- [x] #5 Spec phase: Phase 2: Fix
- [x] #6 Spec phase: Phase 3: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/explainer-diagram-defects-runbook.md. Worktree .worktrees/task-0178, branch task-0178-timeline-label-clip.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The timeline added 60px on top of each end label's half-width, so a five-entry timeline was 936px wide in an 826px column and its last label scrolled out of view. The end inset is now the half-width plus 12px (60px minimum) and the column gap is 160px. The example timeline is 800px wide and fits at 1280px. Two tests cover long labels on the first and last entry. Timelines of six or more entries still scroll. Version 2.4.7, explainer skill 0.1.5.
<!-- SECTION:FINAL_SUMMARY:END -->
