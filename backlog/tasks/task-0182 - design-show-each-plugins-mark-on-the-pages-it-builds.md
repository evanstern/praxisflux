---
id: TASK-0182
title: 'design: show each plugin''s mark on the pages it builds'
status: To Do
assignee: []
created_date: '2026-12-29T04:01:40Z'
labels: []
dependencies: []
ordinal: 207000
workflow_history:
  - at: '2026-12-29T04:01:42Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Follow-up to TASK-0170 (PR 191). The twelve marks ship in lib/html/marks.html. No page shows a plugin's own mark: each page ends with the plain ring in its stamp line. Put each plugin's mark on the pages that plugin builds. Page builders: explainer, architecture-explorer, codebase-to-course, research (vault-artifact), educate (deck). Decide with the operator where the mark goes: the stamp line, the page header, or both. Follow the rule in lib/toolkit/praxis-design.md: full mark at 24px and above, emblem alone below 24px. Stamp the mark regions through scripts/sync-shared.mjs; do not copy by hand. Depends on TASK-0170.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The operator approves where the mark shows on a page before any page changes
- [ ] #2 Each page-building plugin shows its own mark in light and dark
- [ ] #3 The mark regions reach each consumer through sync-shared, and sync-shared --check passes
- [ ] #4 A page built before this change still loads with no error
- [ ] #5 All repo gates pass and the marketplace version rises
<!-- AC:END -->
