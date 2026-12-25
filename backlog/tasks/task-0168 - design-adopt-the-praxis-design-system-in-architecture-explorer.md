---
id: TASK-0168
title: 'design: adopt the praxis design system in architecture-explorer'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-25T03:18:17Z'
updated_date: '2026-12-25T09:04:24Z'
field_updated_at:
  status: '2026-12-25T08:49:36.925Z'
  assignee: '2026-12-25T08:49:36.925Z'
  content: '2026-12-25T09:04:24.911Z'
labels: []
dependencies: []
ordinal: 193000
workflow_history:
  - at: '2026-12-25T03:18:18Z'
    status: To Do
  - at: '2026-12-25T08:49:36Z'
    from: To Do
    status: In Progress
  - at: '2026-12-25T09:04:24Z'
    checked: {ac: [4, 5]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec 081 (TASK-0165) ships the suite palette. Decision D4: the Neutral theme in references/themes.md becomes the suite palette, the site gains a dark mode, and the yellow --accent button fill is replaced. The lit tour step uses the accent. The selected box uses ink with corner handles. The diagram stage sits on the dotted grid. Reference: docs/design/praxis-design-system/round-2/d-hybrid.html, Architecture-explorer surface. Depends on TASK-0165.

Spec: specs/083-explorer-design-adoption
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 themes.md and site-spec.md state the suite palette for light and dark, and the site gate accepts a dark mode
- [ ] #2 A built explorer site follows the OS theme and has a working toggle, with one request and no console error
- [ ] #3 All repo gates pass and the marketplace version rises
- [x] #4 Spec phase: References
- [x] #5 Spec phase: Verification and gate
- [ ] #6 Spec phase: Proof and release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Claimed 2026-12-25 under docs/design/design-adoption-runbook.md. Worktree .worktrees/task-0168, branch task-0168-explorer-design-adoption.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6
<!-- SECTION:NOTES:END -->
