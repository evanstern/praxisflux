---
id: TASK-0171
title: 'explainer: stop the diagram info badge from covering a sequence label'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-25T11:47:35Z'
updated_date: '2026-12-28T17:28:48Z'
field_updated_at:
  status: '2026-12-28T17:28:48.157Z'
  assignee: '2026-12-28T17:09:56.735Z'
  content: '2026-12-28T17:28:48.157Z'
labels: []
dependencies: []
ordinal: 196000
workflow_history:
  - at: '2026-12-25T11:47:36Z'
    status: To Do
  - at: '2026-12-28T17:09:56Z'
    from: To Do
    status: In Progress
  - at: '2026-12-28T17:28:48Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5, 6]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design adoption sweep (TASK-0167, PR 177). The "i" badge on an explainer diagram can cover the end of a long sequence label. Area: explainer/core/diagrams/. Move the badge or shorten the label area so the two never overlap. Test with a sequence diagram that has a long label, in light and dark.

Spec: specs/085-explainer-badge-overlap
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 No badge overlaps a label in a sequence diagram with long labels at 1280px and 375px wide
- [x] #2 A test covers the long-label case
- [x] #3 All repo gates pass and the marketplace version rises
- [x] #4 Spec phase: Reproduce and test
- [x] #5 Spec phase: Fix
- [x] #6 Spec phase: Proof and release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/design-followups-runbook.md. Worktree .worktrees/task-0171, branch task-0171-explainer-badge-overlap.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Advisor: phase=unscheduled-implementer-start served=claude-fable-5-2 outcome=adopted

Proof: 3 badge overlaps before (704.6 square px at 1280 wide), 0 after, light and dark, 1280 and 375 wide. Orchestrator viewed before and after screenshots.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
info.js places the badge with a pure function (placeBadge) that picks the first position covering no text of its node; the sequence renderer leaves room beside the longest label. Tests cover long label, short label, view-box edge and the fallback. Released as 2.4.2.
<!-- SECTION:FINAL_SUMMARY:END -->
