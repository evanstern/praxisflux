---
id: TASK-0169
title: 'design: adopt the praxis design system in codebase-to-course'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-25T03:18:18Z'
updated_date: '2026-12-25T09:05:09Z'
field_updated_at:
  status: '2026-12-25T08:50:18.149Z'
  assignee: '2026-12-25T08:50:18.149Z'
  content: '2026-12-25T09:05:09.249Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec 081 (TASK-0165) ships the suite palette and type. Decision D3: the course drops Google Fonts and uses the suite stacks and the neutral grey ground. Rewrite the warm-palette rule in SKILL.md to the suite rule. The course keeps its --color-* token names (decision D2) and maps them to the suite values. The course gate then allows no external host. Reference: docs/design/praxis-design-system/round-2/d-hybrid.html, Course surface. Depends on TASK-0165.

Spec: specs/084-course-design-adoption
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The course template loads no external host, and its gate fails a page that loads one
- [ ] #2 A built course shows the suite type and ground in light and dark, with one request and no console error
- [ ] #3 All repo gates pass and the marketplace version rises
- [x] #4 Spec phase: Template and gate
- [x] #5 Spec phase: Stylesheet
- [ ] #6 Spec phase: Mark, stamp and rules text
- [ ] #7 Spec phase: Proof and release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Claimed 2026-12-25 under docs/design/design-adoption-runbook.md. Worktree .worktrees/task-0169, branch task-0169-course-design-adoption.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6
<!-- SECTION:NOTES:END -->
