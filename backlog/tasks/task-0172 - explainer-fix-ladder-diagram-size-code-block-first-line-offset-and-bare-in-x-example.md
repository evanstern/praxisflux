---
id: TASK-0172
title: >-
  explainer: fix ladder diagram size, code block first-line offset and bare < in
  x-example
status: To Do
assignee: []
created_date: '2026-12-25T11:47:36Z'
labels: []
dependencies: []
ordinal: 197000
workflow_history:
  - at: '2026-12-25T11:47:37Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design adoption sweep (TASK-0167, PR 177). Three small render defects in the explainer. 1. The ladder diagram renders too large at 1280px wide. 2. The first line of a code block sits offset from the other lines. 3. The x-example element rejects a bare < character. Area: explainer/core/diagrams/, explainer/core/patterns/ and the explainer build scripts.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The ladder diagram fits its column at 1280px wide and no text is under 12px
- [ ] #2 The first line of a code block aligns with the other lines
- [ ] #3 An x-example with a bare < builds, or the build names the fix in its error
- [ ] #4 All repo gates pass and the marketplace version rises
<!-- AC:END -->
