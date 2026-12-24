---
id: TASK-0163
title: >-
  architecture-explorer: offer non-cloud boundary groupings in the architect
  guide
status: To Do
assignee: []
created_date: '2026-12-24T17:51:01Z'
labels: []
dependencies: []
ordinal: 188000
workflow_history:
  - at: '2026-12-24T17:51:03Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The architect guide lists boundaries only as cloud accounts, VPCs and tenants. For a repository-and-tooling subject the architect finds no fit and leaves the boundaries empty. Found on the first real run (praxisflux, 2026-12-24).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 references/architect-guide.md names non-cloud boundary kinds, with repository, host project and external services as examples
- [ ] #2 The guide tells the architect to propose a boundary set when the sources define none, and to record it as a judgment call in model-summary.md
- [ ] #3 references/data-contract.md states whether boundaries[].contains holds zone ids, component ids, or both
- [ ] #4 The plugin version is raised and all repo gates pass
<!-- AC:END -->
