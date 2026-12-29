---
id: TASK-0178
title: 'explainer: stop the timeline from clipping its last label'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-28T18:51:04Z'
updated_date: '2026-12-29T00:31:32Z'
field_updated_at:
  status: '2026-12-29T00:30:40.820Z'
  assignee: '2026-12-29T00:30:40.820Z'
  content: '2026-12-29T00:31:32.250Z'
labels: []
dependencies: []
ordinal: 203000
workflow_history:
  - at: '2026-12-28T18:51:05Z'
    status: To Do
  - at: '2026-12-29T00:30:40Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design follow-ups sweep (TASK-0172, PR 183). The timeline diagram clips the label of its last event at the right edge of the view box. Area: explainer/core/diagrams/timeline/render.mjs. Make the view box wide enough for the widest label at each end. The defect is visible at 1280px wide and predates the max-width cap of TASK-0172.

Spec: specs/090-timeline-label-clip
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 No timeline label is clipped at 1280px or 375px wide
- [ ] #2 A test covers a long label on the first and the last event
- [ ] #3 All repo gates pass and the marketplace version rises
- [ ] #4 Spec phase: Phase 1: Reproduce
- [ ] #5 Spec phase: Phase 2: Fix
- [ ] #6 Spec phase: Phase 3: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/explainer-diagram-defects-runbook.md. Worktree .worktrees/task-0178, branch task-0178-timeline-label-clip.
<!-- SECTION:NOTES:END -->
