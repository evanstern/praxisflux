---
id: TASK-0169
title: 'design: adopt the praxis design system in codebase-to-course'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-25T03:18:18Z'
updated_date: '2026-12-25T09:37:32Z'
field_updated_at:
  status: '2026-12-25T09:37:32.302Z'
  assignee: '2026-12-25T08:50:18.149Z'
  content: '2026-12-25T09:37:32.302Z'
labels: []
dependencies: []
ordinal: 194000
workflow_history:
  - at: '2026-12-25T03:18:19Z'
    status: To Do
  - at: '2026-12-25T08:50:18Z'
    from: To Do
    status: In Progress
  - at: '2026-12-25T09:05:09Z'
    checked: {ac: [4, 5]}
  - at: '2026-12-25T09:20:54Z'
    checked: {ac: [1, 2, 3, 6, 7]}
  - at: '2026-12-25T09:37:32Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec 081 (TASK-0165) ships the suite palette and type. Decision D3: the course drops Google Fonts and uses the suite stacks and the neutral grey ground. Rewrite the warm-palette rule in SKILL.md to the suite rule. The course keeps its --color-* token names (decision D2) and maps them to the suite values. The course gate then allows no external host. Reference: docs/design/praxis-design-system/round-2/d-hybrid.html, Course surface. Depends on TASK-0165.

Spec: specs/084-course-design-adoption
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The course template loads no external host, and its gate fails a page that loads one
- [x] #2 A built course shows the suite type and ground in light and dark, with one request and no console error
- [x] #3 All repo gates pass and the marketplace version rises
- [x] #4 Spec phase: Template and gate
- [x] #5 Spec phase: Stylesheet
- [x] #6 Spec phase: Mark, stamp and rules text
- [x] #7 Spec phase: Proof and release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Claimed 2026-12-25 under docs/design/design-adoption-runbook.md. Worktree .worktrees/task-0169, branch task-0169-course-design-adoption.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Decided in spec 084 R4, for the operator to confirm before merge: the per-course accent choice is removed (one suite accent). Courses built before this change fail the new course gate until their Google Fonts links are removed.

Operator, 2026-12-25, in chat, asked "Merge PR 179 (course), which removes the accent picker and publishes v2.4.0?": "Merge PR 179".
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The course template loads no external host, and the course gate no longer allows Google Fonts. styles.css maps every --color-* and --font-* token to its suite value in light and dark, held by test/codebase-to-course.suite-tokens.test.mjs. The per-course accent picker is removed. Each course ends with the stamp line. SKILL.md and design-system.md state the suite rule. Ships in v2.4.0. Courses built earlier fail the new gate until their Google Fonts links are removed; the built courses in this repo stay as built.
<!-- SECTION:FINAL_SUMMARY:END -->
