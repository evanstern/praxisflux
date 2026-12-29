---
id: TASK-0179
title: 'explainer: style the data table under a bar chart'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T18:51:06Z'
updated_date: '2026-12-29T01:13:10Z'
field_updated_at:
  status: '2026-12-29T01:13:10.937Z'
  assignee: '2026-12-29T01:00:53.397Z'
  content: '2026-12-29T01:13:10.937Z'
labels: []
dependencies: []
ordinal: 204000
workflow_history:
  - at: '2026-12-28T18:51:07Z'
    status: To Do
  - at: '2026-12-29T01:00:53Z'
    from: To Do
    status: In Progress
  - at: '2026-12-29T01:13:10Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5, 6]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design follow-ups sweep (TASK-0172, PR 183). The bar diagram prints its data as a table under the chart. The table has no style: no spacing, no rules, and columns that run together. Area: explainer/core/diagrams/bar/render.mjs and explainer/core/shell/shell.css or the table pattern in explainer/core/patterns/table/. Use the suite tokens and the existing table pattern. Do not edit a praxisflux: stamped region.

Spec: specs/092-bar-table-style
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The bar chart data table matches the explainer table pattern in light and dark
- [x] #2 Every text pair in the table reaches 4.5:1 and no text is under 12px
- [x] #3 All repo gates pass and the marketplace version rises
- [x] #4 Spec phase: Phase 1: Reproduce
- [x] #5 Spec phase: Phase 2: Fix
- [x] #6 Spec phase: Phase 3: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/explainer-diagram-defects-runbook.md. Worktree .worktrees/task-0179, branch task-0179-bar-table-style.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The bar chart returned a bare table, and the table pattern's styles apply only inside the .ex-table wrapper. The bar renderer now wraps its table in .ex-table. The build inlines a pattern's CSS when a page uses its class, so a page with only a bar chart now gets the table styles. Cell padding, border and font size equal those of a pattern table. Lowest text contrast 6.09:1; smallest text 14.4px; no page scroll at 375px. Values stay left-aligned, as in the pattern. Version 2.4.9, explainer skill 0.1.7.
<!-- SECTION:FINAL_SUMMARY:END -->
