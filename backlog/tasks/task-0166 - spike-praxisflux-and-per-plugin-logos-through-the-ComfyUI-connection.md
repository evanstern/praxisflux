---
id: TASK-0166
title: 'spike: praxisflux and per-plugin logos through the ComfyUI connection'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-24T22:35:55Z'
updated_date: '2026-12-25T04:19:31Z'
field_updated_at:
  status: '2026-12-25T04:19:31.817Z'
  assignee: '2026-12-24T22:39:56.003Z'
  content: '2026-12-25T04:19:31.817Z'
labels: []
dependencies: []
ordinal: 191000
workflow_history:
  - at: '2026-12-24T22:35:56Z'
    status: To Do
  - at: '2026-12-24T22:39:56Z'
    from: To Do
    status: In Progress
    checked: {ac: [1]}
  - at: '2026-12-24T22:49:30Z'
    checked: {ac: [2]}
  - at: '2026-12-25T03:19:27Z'
    checked: {ac: [3, 4]}
  - at: '2026-12-25T04:19:31Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Explore a logo for praxisflux and one mark for each plugin, as one family that matches the praxis design system (TASK-0165). The marks stamp generated artifacts. Use the local ComfyUI connection to generate concept samples. This task is a spike: it ends with a chosen concept and a recommendation, not with shipped assets.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The operator picks a concept direction from a written shortlist before any image is generated
- [x] #2 Concept samples for the chosen direction are generated locally through ComfyUI and kept with their prompts and settings
- [x] #3 The spike states whether generated images can serve as final marks, given that artifacts must be self-contained and work in light and dark
- [x] #4 The spike recommends the path to final assets and names the follow-up task
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Concept shortlist put to the operator (2026-12-24, in chat): 1 Seal with ring; 2 Ring family; 3 Schematic glyphs; 4 Monogram. Operator chose: Seal with ring — a round seal whose border is the five-segment loop ring, one emblem per plugin in the centre, pressed in vermilion like an ink stamp. Worktree: .worktrees/task-0166, branch task-0166-logo-spike.

Round 1 samples (2026-12-24): four seals generated locally (praxisflux, explainer, architecture-explorer, grounding-wiki) in docs/design/logo-spike/round-1/, prompts and settings in PROMPTS.md. Observed: emblems clear and the family reads as one; the model ignored the five-segment ring (solid double rings); images are raster with a baked background.

Round 2 (2026-12-24): ten ring tests through local ComfyUI, in docs/design/logo-spike/round-2/. Only 'a circle drawn with a five-dash dashed line' gave a segmented ring: five segments with an empty centre (v6, v7), six with an emblem (v8, v9). Segments are unequal and gaps thin. The model does not count reliably.

Operator on round 2 (2026-12-24, in chat): "Agreed, v8 and v9 are the best and with SVG we can add different colors." Findings written: docs/design/logo-spike/FINDINGS.md. Generated images are sketches, not final marks. Recommended follow-up: 'design: draw the praxisflux and per-plugin marks as SVG', not yet carded.

Follow-up carded as TASK-0170 (operator, 2026-12-24, in chat: "Yes, both"). No spec: this spike ships documents and sample images only, under docs/design/logo-spike/. No dispatch: the spike's output is the operator-facing samples and findings, produced through the design conversation.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Two sample rounds ran through local ComfyUI (Z-Image Turbo): four seals, then ten ring tests. The concept is a seal with a five-segment ring and a small line emblem. Generated images are sketches, not final marks: they are raster, carry a baked ground, and the model cannot count ring segments. Final marks are hand-drawn SVG, coloured through suite tokens. Findings: docs/design/logo-spike/FINDINGS.md. Follow-up: TASK-0170.
<!-- SECTION:FINAL_SUMMARY:END -->
