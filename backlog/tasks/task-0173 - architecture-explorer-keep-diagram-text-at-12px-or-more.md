---
id: TASK-0173
title: 'architecture-explorer: keep diagram text at 12px or more'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-25T11:47:37Z'
updated_date: '2026-12-28T17:54:23Z'
field_updated_at:
  status: '2026-12-28T17:54:23.795Z'
  assignee: '2026-12-28T17:34:31.296Z'
  content: '2026-12-28T17:54:23.795Z'
labels: []
dependencies: []
ordinal: 198000
workflow_history:
  - at: '2026-12-25T11:47:39Z'
    status: To Do
  - at: '2026-12-28T17:34:31Z'
    from: To Do
    status: In Progress
  - at: '2026-12-28T17:54:23Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5, 6]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design adoption sweep (TASK-0168, PR 178). Explorer diagrams scale to fit the stage. At 1280px wide a large diagram can render its labels under 12px. The suite rule is a 12px minimum (lib/toolkit/praxis-design.md). Area: architecture-explorer/skills/architecture-explorer/references/site-spec.md, diagram-layout.md and verification.md. Decide the method in the spec: a minimum scale with scroll, or a layout limit that check_layout.mjs reports.

Spec: specs/088-explorer-text-floor
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 No diagram label renders under 12px at 1280px wide on the Intermediate, Technical and System levels
- [x] #2 The verification reference tells the verifier to measure rendered label size
- [x] #3 All repo gates pass and the marketplace version rises
- [x] #4 Spec phase: The rule
- [x] #5 Spec phase: Verification
- [x] #6 Spec phase: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/design-followups-runbook.md. Worktree .worktrees/task-0173, branch task-0173-explorer-text-floor.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Advisor: phase=unscheduled-implementer-start served=claude-fable-5-2 outcome=adopted

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Advisor: phase=unscheduled-implementer-phase-2 served=claude-fable-5-2 outcome=adopted

Proof page built to the new rule: 0 text elements under 12px on all four levels at 1280 and 375 wide; the stage scrolls, the page does not. The old praxisflux explorer site (outside the repo, built before this rule) shows the defect: System 136 of 136 under 12px.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
site-spec.md sets a minimum scale (12 divided by the smallest font size) and a minimum rendered width for every level; a narrower stage scrolls, with an edge cue and keyboard access. diagram-layout.md and themes.md follow. shoot.mjs measures rendered text size per level at 1280 and 375 wide through scripts/text-floor.mjs; verification.md makes any text under 12px a major finding. Skill 0.2.2, released as 2.4.5.
<!-- SECTION:FINAL_SUMMARY:END -->
