---
id: TASK-0169
title: 'design: adopt the praxis design system in codebase-to-course'
status: To Do
assignee: []
created_date: '2026-12-25T03:18:18Z'
labels: []
dependencies: []
ordinal: 194000
workflow_history:
  - at: '2026-12-25T03:18:19Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec 081 (TASK-0165) ships the suite palette and type. Decision D3: the course drops Google Fonts and uses the suite stacks and the neutral grey ground. Rewrite the warm-palette rule in SKILL.md to the suite rule. The course keeps its --color-* token names (decision D2) and maps them to the suite values. The course gate then allows no external host. Reference: docs/design/praxis-design-system/round-2/d-hybrid.html, Course surface. Depends on TASK-0165.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The course template loads no external host, and its gate fails a page that loads one
- [ ] #2 A built course shows the suite type and ground in light and dark, with one request and no console error
- [ ] #3 All repo gates pass and the marketplace version rises
<!-- AC:END -->
