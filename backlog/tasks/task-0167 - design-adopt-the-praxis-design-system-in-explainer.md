---
id: TASK-0167
title: 'design: adopt the praxis design system in explainer'
status: To Do
assignee: []
created_date: '2026-12-25T03:18:16Z'
labels: []
dependencies: []
ordinal: 192000
workflow_history:
  - at: '2026-12-25T03:18:17Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Spec 081 (TASK-0165) ships the suite palette, type, mark and stamp line in lib/html/base.html. Explainer keeps its --ex-* token names (decision D2). Map those names to the suite values in explainer/core/brand/neutral.css. Use the suite type stacks in core/shell/shell.css. Add the mark and the stamp line to the shell. Reference: docs/design/praxis-design-system/round-2/d-hybrid.html, Explainer surface. Depends on TASK-0165.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every --ex-* token in neutral.css takes its value from the suite palette, in light and dark
- [ ] #2 A built explainer page shows the suite type, the mark and the stamp line, with one request and no console error
- [ ] #3 All repo gates pass and the marketplace version rises
<!-- AC:END -->
