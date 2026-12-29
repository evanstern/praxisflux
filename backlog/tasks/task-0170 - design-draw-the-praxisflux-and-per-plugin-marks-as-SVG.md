---
id: TASK-0170
title: 'design: draw the praxisflux and per-plugin marks as SVG'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-25T04:18:17Z'
updated_date: '2026-12-29T03:03:26Z'
field_updated_at:
  status: '2026-12-29T03:03:26.877Z'
  assignee: '2026-12-29T03:03:26.877Z'
  content: '2026-12-29T03:03:26.877Z'
labels: []
dependencies: []
ordinal: 195000
workflow_history:
  - at: '2026-12-25T04:18:18Z'
    status: To Do
  - at: '2026-12-29T03:03:26Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The logo spike (TASK-0166) found that generated images are sketches, not final marks. Findings: docs/design/logo-spike/FINDINGS.md. Draw each mark by hand as inline SVG. The ring is the five-segment ring that spec 081 ships in lib/html/base.html (region praxisflux:mark). The emblem sits in the centre of the ring. The look to match: docs/design/logo-spike/round-2/ring-v8.png and ring-v9.png (operator, 2026-12-24). Colour every part through CSS classes that read the suite tokens. Use local ComfyUI only to sketch an emblem for a plugin that has none. The operator picks each emblem before it is drawn. Depends on TASK-0166.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The operator approves an emblem for praxisflux and for each plugin before it is drawn
- [ ] #2 Each mark is inline SVG, takes colour through CSS classes, and follows light and dark
- [ ] #3 Each mark stays legible at 16px and ships vendored through lib/
- [ ] #4 All repo gates pass and the marketplace version rises
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Design rounds (pdlc:design-rounds). Long-running worktree .worktrees/task-0170, branch task-0170-svg-marks. Options live in docs/design/marks/. The spec is written after the operator picks the emblems.
<!-- SECTION:NOTES:END -->
