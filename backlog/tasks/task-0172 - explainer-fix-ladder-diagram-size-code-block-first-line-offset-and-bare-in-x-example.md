---
id: TASK-0172
title: >-
  explainer: fix ladder diagram size, code block first-line offset and bare < in
  x-example
status: Done
assignee:
  - '@claude'
created_date: '2026-12-25T11:47:36Z'
updated_date: '2026-12-28T17:45:00Z'
field_updated_at:
  status: '2026-12-28T17:45:00.262Z'
  assignee: '2026-12-28T17:34:02.674Z'
  content: '2026-12-28T17:45:00.262Z'
labels: []
dependencies: []
ordinal: 197000
workflow_history:
  - at: '2026-12-25T11:47:37Z'
    status: To Do
  - at: '2026-12-28T17:34:02Z'
    from: To Do
    status: In Progress
  - at: '2026-12-28T17:45:00Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5, 6, 7]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design adoption sweep (TASK-0167, PR 177). Three small render defects in the explainer. 1. The ladder diagram renders too large at 1280px wide. 2. The first line of a code block sits offset from the other lines. 3. The x-example element rejects a bare < character. Area: explainer/core/diagrams/, explainer/core/patterns/ and the explainer build scripts.

Spec: specs/087-explainer-render-defects
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The ladder diagram fits its column at 1280px wide and no text is under 12px
- [x] #2 The first line of a code block aligns with the other lines
- [x] #3 An x-example with a bare < builds, or the build names the fix in its error
- [x] #4 All repo gates pass and the marketplace version rises
- [x] #5 Spec phase: Reproduce
- [x] #6 Spec phase: Fix
- [x] #7 Spec phase: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/design-followups-runbook.md. Worktree .worktrees/task-0172, branch task-0172-explainer-render-defects.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Proof at 1280 wide: ladder rendered width 826 to 396 and 230 (text 25-47px to 12-13px); code line one offset 6.7px to 0; bare < builds for 'a < b', '<=', '<<' and fails with file, line and &lt; for forms that look like a tag ('a<b', 'List<string>'). Orchestrator viewed before and after screenshots. A ladder with panel badges scrolls at 375px wide instead of shrinking its badges under 12px.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Every explainer diagram SVG takes a max-width from its view box, so a narrow diagram no longer stretches to the column. Code blocks lose the inline code padding that offset line one. x-example accepts a bare < that cannot be a tag and names the fix otherwise; markup.md documents the rule. Skill 0.1.4, released as 2.4.4.
<!-- SECTION:FINAL_SUMMARY:END -->
