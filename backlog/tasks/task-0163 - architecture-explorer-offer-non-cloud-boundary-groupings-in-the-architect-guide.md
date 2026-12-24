---
id: TASK-0163
title: >-
  architecture-explorer: offer non-cloud boundary groupings in the architect
  guide
status: In Progress
assignee: []
created_date: '2026-12-24T17:51:01Z'
updated_date: '2026-12-24T18:02:22Z'
field_updated_at:
  status: '2026-12-24T17:57:04.902Z'
  content: '2026-12-24T18:02:22.718Z'
labels: []
dependencies: []
ordinal: 188000
workflow_history:
  - at: '2026-12-24T17:51:03Z'
    status: To Do
  - at: '2026-12-24T17:57:04Z'
    from: To Do
    status: In Progress
  - at: '2026-12-24T18:00:50Z'
    checked: {ac: [1]}
  - at: '2026-12-24T18:00:50Z'
    checked: {ac: [2]}
  - at: '2026-12-24T18:00:51Z'
    checked: {ac: [3]}
  - at: '2026-12-24T18:00:51Z'
    checked: {ac: [5]}
  - at: '2026-12-24T18:02:22Z'
    checked: {ac: [4]}
  - at: '2026-12-24T18:02:22Z'
    checked: {ac: [6]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The architect guide lists boundaries only as cloud accounts, VPCs and tenants. For a repository-and-tooling subject the architect finds no fit and leaves the boundaries empty. Found on the first real run (praxisflux, 2026-12-24).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 references/architect-guide.md names non-cloud boundary kinds, with repository, host project and external services as examples
- [x] #2 The guide tells the architect to propose a boundary set when the sources define none, and to record it as a judgment call in model-summary.md
- [x] #3 references/data-contract.md states whether boundaries[].contains holds zone ids, component ids, or both
- [x] #4 The plugin version is raised and all repo gates pass
- [x] #5 Spec phase: Guide and contract
- [x] #6 Spec phase: Version, wiki and gates
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Spec: specs/079-explorer-boundary-kinds

Added non-cloud boundary kinds and the propose-a-set rule to the architect guide; defined boundaries[].contains in the data contract; made kind acct wording neutral; skill 0.1.1, release 1.6.2; re-pinned 14 wiki notes (no description change, so CAPSULES.md not regenerated). SKILL.md line 20 still says 'account boundaries' (outside R4's two files).
<!-- SECTION:NOTES:END -->
