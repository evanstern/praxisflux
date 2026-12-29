---
id: TASK-0170
title: 'design: draw the praxisflux and per-plugin marks as SVG'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-25T04:18:17Z'
updated_date: '2026-12-29T03:10:26Z'
field_updated_at:
  status: '2026-12-29T03:03:26.877Z'
  assignee: '2026-12-29T03:03:26.877Z'
  content: '2026-12-29T03:10:26.691Z'
labels: []
dependencies: []
ordinal: 195000
workflow_history:
  - at: '2026-12-25T04:18:18Z'
    status: To Do
  - at: '2026-12-29T03:03:26Z'
    from: To Do
    status: In Progress
  - at: '2026-12-29T03:10:26Z'
    checked: {ac: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The logo spike (TASK-0166) found that generated images are sketches, not final marks. Findings: docs/design/logo-spike/FINDINGS.md. Draw each mark by hand as inline SVG. The ring is the five-segment ring that spec 081 ships in lib/html/base.html (region praxisflux:mark). The emblem sits in the centre of the ring. The look to match: docs/design/logo-spike/round-2/ring-v8.png and ring-v9.png (operator, 2026-12-24). Colour every part through CSS classes that read the suite tokens. Use local ComfyUI only to sketch an emblem for a plugin that has none. The operator picks each emblem before it is drawn. Depends on TASK-0166.

Spec: specs/095-svg-marks
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The operator approves an emblem for praxisflux and for each plugin before it is drawn
- [ ] #2 Each mark is inline SVG, takes colour through CSS classes, and follows light and dark
- [ ] #3 Each mark stays legible at 16px and ships vendored through lib/
- [ ] #4 All repo gates pass and the marketplace version rises
- [ ] #5 Spec phase: Phase 1: Tests and source
- [ ] #6 Spec phase: Phase 2: Vendor and document
- [ ] #7 Spec phase: Phase 3: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Design rounds (pdlc:design-rounds). Long-running worktree .worktrees/task-0170, branch task-0170-svg-marks. Options live in docs/design/marks/. The spec is written after the operator picks the emblems.

Round 1 (2026-12-29): docs/design/marks/round-1.html. Two hand-drawn SVG emblems (A, B) for praxisflux and each of the 11 plugins, inside the shipped ring. Two colourings: ink ring with one accent segment for the plugin's stage (ground, plan, build, gate, teach), or all accent. Three small-size treatments: full, thin ring, emblem alone. Asked of the operator: A or B per mark; the colouring; the treatment under 24px. Known weak drawings: spec-bridge A (bridge sits low), build A (hammer reads as a bolt), team-review A (reads as a face).

Decision (operator, 2026-12-29, in chat: "Yours, but educate - A"): docs/decisions/task-0170-marks.md. Spec 095 written against it.
<!-- SECTION:NOTES:END -->
