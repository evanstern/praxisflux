---
id: TASK-0165
title: 'design: create the praxis design system'
status: Done
assignee: []
created_date: '2026-12-24T17:51:05Z'
updated_date: '2026-12-25T03:45:58Z'
field_updated_at:
  status: '2026-12-25T03:45:58.580Z'
  content: '2026-12-25T03:45:58.580Z'
labels: []
dependencies: []
ordinal: 190000
workflow_history:
  - at: '2026-12-24T17:51:07Z'
    status: To Do
  - at: '2026-12-24T21:40:50Z'
    from: To Do
    status: In Progress
    checked: {ac: [1]}
  - at: '2026-12-25T02:57:26Z'
    checked: {ac: [2]}
  - at: '2026-12-25T03:05:48Z'
    checked: {ac: [3]}
  - at: '2026-12-25T03:28:55Z'
    checked: {ac: [4, 5]}
  - at: '2026-12-25T03:45:58Z'
    from: In Progress
    status: Done
    checked: {ac: [6, 7]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The operator wants a praxis design system (requested 2026-12-24). The scope is open: explainer brand first, or one system for every page-building plugin (explainer, architecture-explorer, codebase-to-course, research vault-artifact). The deliverable is not knowable until the operator picks a direction. Run this task through pdlc:design-rounds.

Spec: specs/081-praxis-design-system
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The operator's scope choice is recorded on this card: explainer first, or the whole suite
- [x] #2 Design rounds produce comparable options, and the operator's selection is recorded as a decision
- [x] #3 A spec is written against the selected direction
- [x] #4 Spec phase: Tokens and base styles
- [x] #5 Spec phase: Mark, stamp and usage rules
- [x] #6 Spec phase: Consumers
- [x] #7 Spec phase: Policy, release and gates
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Scope (operator, 2026-12-24, in chat): "Whole suite" — one design system for every page-building plugin: explainer, architecture-explorer, codebase-to-course, research vault-artifact.
Long-running design worktree: .worktrees/task-0165, branch task-0165-praxis-design-system. Run through pdlc:design-rounds. No spec number is claimed until the operator has selected a direction.

Round 1 (2026-12-24): three comparable options in docs/design/praxis-design-system/round-1/, built to BRIEF.md (binding constraints C1-C7; same seven sections and the same shipped copy in each). Each renders with 1 request and 0 console errors in light and dark (orchestrator check).
- A · Ledger (a-ledger.html): paper and ink, system serif headings, one vermilion accent, hairline rules. Risk: reads as a document, not a tool. Lowest text contrast 5.34:1.
- B · Chassis (b-chassis.html): cool slate, mono micro-labels, cobalt with an amber signal, schematic diagrams. Risk: generic developer-tool look; contradicts codebase-to-course's ban on cold whites and blues. Lowest 5.51:1.
- C · Loop (c-loop.html): five stage hues (ground, plan, build, gate, teach) that double as series colours; rounded, friendly. Risk: hues compete with status colours; dark-mode filled bands are very bright; the rounded font is not shown in Chromium. Lowest 4.71:1.
Asked of the operator: pick one direction, or name a hybrid. Open policy questions are listed in BRIEF.md under 'Conflicts the design must settle'.

Round 1 feedback (operator, 2026-12-24, in chat): no single option chosen; a hybrid named. Keep Chassis' background and lines (grey tones, the dotted grid behind the explorer diagram, its explorer surface). Keep Ledger's spacing and typography, and its colours subject to re-tuning on grey. Keep Loop's loop icon as the mark and stage indicator. Rejected: Ledger's off-white paper background ('graytones are the easiest on the eyes and least distracting'). Round 2 builds this as option D; see docs/design/praxis-design-system/round-2/BRIEF.md.

Round 2 (2026-12-24): one option, D · Hybrid (docs/design/praxis-design-system/round-2/d-hybrid.html), built from the operator's round 1 feedback: Ledger type and spacing, Chassis grey ground, lines and dotted grid, Loop ring as mark and stage indicator. Carries a Ground switch (Neutral grey / Cool slate), four palettes. Lit = accent, selected = ink with corner handles. Lowest declared text contrast 4.98:1. Known issues: the fixed switch bar covers part of the swatch grid; the bad status colour sits close to the vermilion accent. Asked of the operator: accept D or name changes, and pick a ground.

Decision (operator, 2026-12-24, in chat: "Yes, neutral grey"): option D hybrid on the Neutral grey ground is the praxis design direction. Record: docs/decisions/task-0165-praxis-design-system.md. Reference file: docs/design/praxis-design-system/round-2/d-hybrid.html. Next: claim a spec number and write the spec against the record.

Spec 081 drafted against the decision record (specs/081-praxis-design-system). Status: draft, awaiting operator sign-off on D1-D6. No implementation dispatch before sign-off.

Spec 081 signed off (operator, 2026-12-24, in chat: "Sign off D1–D6"). D5: this task ships the foundation; three follow-up cards adopt it in explainer, architecture-explorer and codebase-to-course. Tier: sonnet (claude-sonnet-5-6), one implementer per tasks.md phase.

Spec 081 R6 amended (operator, 2026-12-24, question card: "Graphics only, 3:1"): series colours are graphics only, never text, held to 3:1. Found by the phase 1 contrast test: light series-2 3.66, series-3 4.36, series-5 4.35 on --bg.
Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Phase 1 committed 210e2d30, phase 2 committed d949dcfc.
Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Phase 3 committed 00249ce4. Phase 4 committed b0d44bf2, c9623502, b2008156, bc1def69. All repo gates exit 0; node --test 1479 pass. Version 2.1.0.
Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6
Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6
Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6
Known, not changed: the educate deck's fixed nav covers the footer page number at 1280x720 (same on main before this task).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The praxis design system foundation ships in lib/html/base.html: the Neutral grey suite palette for light and dark, the extended token schema, serif headings, the five-segment ring mark, the stamp line, and lib/toolkit/praxis-design.md. A contrast test guards the token pairs. The educate deck and research vault-artifact pages render with it. Decision: docs/decisions/task-0165-praxis-design-system.md. Spec: specs/081-praxis-design-system. Adoption in explainer, architecture-explorer and codebase-to-course is TASK-0167, TASK-0168 and TASK-0169.
<!-- SECTION:FINAL_SUMMARY:END -->
