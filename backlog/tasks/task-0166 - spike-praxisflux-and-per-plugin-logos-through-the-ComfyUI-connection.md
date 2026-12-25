---
id: TASK-0166
title: 'spike: praxisflux and per-plugin logos through the ComfyUI connection'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-24T22:35:55Z'
updated_date: '2026-12-25T03:13:19Z'
field_updated_at:
  status: '2026-12-24T22:39:56.003Z'
  assignee: '2026-12-24T22:39:56.003Z'
  content: '2026-12-25T03:13:19.892Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Explore a logo for praxisflux and one mark for each plugin, as one family that matches the praxis design system (TASK-0165). The marks stamp generated artifacts. Use the local ComfyUI connection to generate concept samples. This task is a spike: it ends with a chosen concept and a recommendation, not with shipped assets.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The operator picks a concept direction from a written shortlist before any image is generated
- [x] #2 Concept samples for the chosen direction are generated locally through ComfyUI and kept with their prompts and settings
- [ ] #3 The spike states whether generated images can serve as final marks, given that artifacts must be self-contained and work in light and dark
- [ ] #4 The spike recommends the path to final assets and names the follow-up task
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Concept shortlist put to the operator (2026-12-24, in chat): 1 Seal with ring; 2 Ring family; 3 Schematic glyphs; 4 Monogram. Operator chose: Seal with ring — a round seal whose border is the five-segment loop ring, one emblem per plugin in the centre, pressed in vermilion like an ink stamp. Worktree: .worktrees/task-0166, branch task-0166-logo-spike.

Round 1 samples (2026-12-24): four seals generated locally (praxisflux, explainer, architecture-explorer, grounding-wiki) in docs/design/logo-spike/round-1/, prompts and settings in PROMPTS.md. Observed: emblems clear and the family reads as one; the model ignored the five-segment ring (solid double rings); images are raster with a baked background.

Round 2 (2026-12-24): ten ring tests through local ComfyUI, in docs/design/logo-spike/round-2/. Only 'a circle drawn with a five-dash dashed line' gave a segmented ring: five segments with an empty centre (v6, v7), six with an emblem (v8, v9). Segments are unequal and gaps thin. The model does not count reliably.
<!-- SECTION:NOTES:END -->
