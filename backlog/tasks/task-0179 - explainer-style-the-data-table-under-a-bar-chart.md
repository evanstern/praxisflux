---
id: TASK-0179
title: 'explainer: style the data table under a bar chart'
status: To Do
assignee: []
created_date: '2026-12-28T18:51:06Z'
labels: []
dependencies: []
ordinal: 204000
workflow_history:
  - at: '2026-12-28T18:51:07Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design follow-ups sweep (TASK-0172, PR 183). The bar diagram prints its data as a table under the chart. The table has no style: no spacing, no rules, and columns that run together. Area: explainer/core/diagrams/bar/render.mjs and explainer/core/shell/shell.css or the table pattern in explainer/core/patterns/table/. Use the suite tokens and the existing table pattern. Do not edit a praxisflux: stamped region.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The bar chart data table matches the explainer table pattern in light and dark
- [ ] #2 Every text pair in the table reaches 4.5:1 and no text is under 12px
- [ ] #3 All repo gates pass and the marketplace version rises
<!-- AC:END -->
