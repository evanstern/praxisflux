---
id: TASK-0167
title: 'design: adopt the praxis design system in explainer'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-25T03:18:16Z'
updated_date: '2026-12-25T09:24:03Z'
field_updated_at:
  status: '2026-12-25T09:24:03.097Z'
  assignee: '2026-12-25T08:49:02.185Z'
  content: '2026-12-25T09:24:03.097Z'
labels: []
dependencies: []
ordinal: 192000
workflow_history:
  - at: '2026-12-25T03:18:17Z'
    status: To Do
  - at: '2026-12-25T08:49:02Z'
    from: To Do
    status: In Progress
  - at: '2026-12-25T09:00:53Z'
    checked: {ac: [4]}
  - at: '2026-12-25T09:06:50Z'
    checked: {ac: [5]}
  - at: '2026-12-25T09:14:24Z'
    checked: {ac: [1, 2, 3, 6]}
  - at: '2026-12-25T09:24:03Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec 081 (TASK-0165) ships the suite palette, type, mark and stamp line in lib/html/base.html. Explainer keeps its --ex-* token names (decision D2). Map those names to the suite values in explainer/core/brand/neutral.css. Use the suite type stacks in core/shell/shell.css. Add the mark and the stamp line to the shell. Reference: docs/design/praxis-design-system/round-2/d-hybrid.html, Explainer surface. Depends on TASK-0165.

Spec: specs/082-explainer-design-adoption
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every --ex-* token in neutral.css takes its value from the suite palette, in light and dark
- [x] #2 A built explainer page shows the suite type, the mark and the stamp line, with one request and no console error
- [x] #3 All repo gates pass and the marketplace version rises
- [x] #4 Spec phase: Tokens
- [x] #5 Spec phase: Shell
- [x] #6 Spec phase: Proof and release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Claimed 2026-12-25 under docs/design/design-adoption-runbook.md. Worktree .worktrees/task-0167, branch task-0167-explainer-design-adoption.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Advisor: phase=unscheduled-implementer-phase-3 served=claude-fable-5-2 outcome=adopted

Operator, 2026-12-25, in chat, after seeing the light and dark screenshots: "Merge PR 177".
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Explainer pages use the suite palette, type, mark and stamp line. neutral.css maps every --ex-* token to its suite value, held by test/explainer/suite-brand.test.mjs. Shell, pattern and diagram CSS use the suite stacks with no text below 12px. Proof screenshots are in docs/design/praxis-design-system/adoption/. Ships in v2.2.0.
<!-- SECTION:FINAL_SUMMARY:END -->
