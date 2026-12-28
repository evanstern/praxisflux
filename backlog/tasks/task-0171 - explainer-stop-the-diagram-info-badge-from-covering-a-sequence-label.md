---
id: TASK-0171
title: 'explainer: stop the diagram info badge from covering a sequence label'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-25T11:47:35Z'
updated_date: '2026-12-28T17:16:02Z'
field_updated_at:
  status: '2026-12-28T17:09:56.735Z'
  assignee: '2026-12-28T17:09:56.735Z'
  content: '2026-12-28T17:16:02.581Z'
labels: []
dependencies: []
ordinal: 196000
workflow_history:
  - at: '2026-12-25T11:47:36Z'
    status: To Do
  - at: '2026-12-28T17:09:56Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design adoption sweep (TASK-0167, PR 177). The "i" badge on an explainer diagram can cover the end of a long sequence label. Area: explainer/core/diagrams/. Move the badge or shorten the label area so the two never overlap. Test with a sequence diagram that has a long label, in light and dark.

Spec: specs/085-explainer-badge-overlap
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 No badge overlaps a label in a sequence diagram with long labels at 1280px and 375px wide
- [ ] #2 A test covers the long-label case
- [ ] #3 All repo gates pass and the marketplace version rises
- [ ] #4 Spec phase: Reproduce and test
- [ ] #5 Spec phase: Fix
- [ ] #6 Spec phase: Proof and release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/design-followups-runbook.md. Worktree .worktrees/task-0171, branch task-0171-explainer-badge-overlap.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6
<!-- SECTION:NOTES:END -->
