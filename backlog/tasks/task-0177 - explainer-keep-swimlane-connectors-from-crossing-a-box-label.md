---
id: TASK-0177
title: 'explainer: keep swimlane connectors from crossing a box label'
status: To Do
assignee: []
created_date: '2026-12-28T18:51:03Z'
labels: []
dependencies: []
ordinal: 202000
workflow_history:
  - at: '2026-12-28T18:51:04Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design follow-ups sweep (TASK-0172, PR 183). In a swimlanes diagram a connector line runs through the label of a box. The line reads as a strikethrough. Area: explainer/core/diagrams/swimlanes/render.mjs. Route each connector from box edge to box edge. Draw connectors behind the boxes, or end them at the box border. Proof page: the swimlanes example in explainer/core/diagrams/swimlanes/example.json.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 No connector crosses the text of a box in the swimlanes example, in light and dark
- [ ] #2 A test covers a connector between two boxes in different lanes
- [ ] #3 All repo gates pass and the marketplace version rises
<!-- AC:END -->
