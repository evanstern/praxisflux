---
id: TASK-0173
title: 'architecture-explorer: keep diagram text at 12px or more'
status: To Do
assignee: []
created_date: '2026-12-25T11:47:37Z'
labels: []
dependencies: []
ordinal: 198000
workflow_history:
  - at: '2026-12-25T11:47:39Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design adoption sweep (TASK-0168, PR 178). Explorer diagrams scale to fit the stage. At 1280px wide a large diagram can render its labels under 12px. The suite rule is a 12px minimum (lib/toolkit/praxis-design.md). Area: architecture-explorer/skills/architecture-explorer/references/site-spec.md, diagram-layout.md and verification.md. Decide the method in the spec: a minimum scale with scroll, or a layout limit that check_layout.mjs reports.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 No diagram label renders under 12px at 1280px wide on the Intermediate, Technical and System levels
- [ ] #2 The verification reference tells the verifier to measure rendered label size
- [ ] #3 All repo gates pass and the marketplace version rises
<!-- AC:END -->
