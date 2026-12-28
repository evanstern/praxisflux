---
id: TASK-0173
title: 'architecture-explorer: keep diagram text at 12px or more'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-25T11:47:37Z'
updated_date: '2026-12-28T17:44:01Z'
field_updated_at:
  status: '2026-12-28T17:34:31.296Z'
  assignee: '2026-12-28T17:34:31.296Z'
  content: '2026-12-28T17:44:01.070Z'
labels: []
dependencies: []
ordinal: 198000
workflow_history:
  - at: '2026-12-25T11:47:39Z'
    status: To Do
  - at: '2026-12-28T17:34:31Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design adoption sweep (TASK-0168, PR 178). Explorer diagrams scale to fit the stage. At 1280px wide a large diagram can render its labels under 12px. The suite rule is a 12px minimum (lib/toolkit/praxis-design.md). Area: architecture-explorer/skills/architecture-explorer/references/site-spec.md, diagram-layout.md and verification.md. Decide the method in the spec: a minimum scale with scroll, or a layout limit that check_layout.mjs reports.

Spec: specs/088-explorer-text-floor
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 No diagram label renders under 12px at 1280px wide on the Intermediate, Technical and System levels
- [ ] #2 The verification reference tells the verifier to measure rendered label size
- [ ] #3 All repo gates pass and the marketplace version rises
- [ ] #4 Spec phase: The rule
- [ ] #5 Spec phase: Verification
- [ ] #6 Spec phase: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/design-followups-runbook.md. Worktree .worktrees/task-0173, branch task-0173-explorer-text-floor.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Advisor: phase=unscheduled-implementer-start served=claude-fable-5-2 outcome=adopted
<!-- SECTION:NOTES:END -->
