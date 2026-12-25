---
id: TASK-0176
title: 'spec-bridge: docs name callers of cli.mjs verify that do not exist'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-25T19:08:13Z'
updated_date: '2026-12-25T19:08:22Z'
field_updated_at:
  status: '2026-12-25T19:08:22.711Z'
  assignee: '2026-12-25T19:08:22.711Z'
  content: '2026-12-25T19:08:22.711Z'
labels: []
dependencies: []
priority: low
type: docs
ordinal: 201000
workflow_history:
  - at: '2026-12-25T19:08:14Z'
    status: To Do
  - at: '2026-12-25T19:08:22Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
spec-bridge/README.md says the verify verb is called by the sweep's per-phase loop and CI. docs/skill-patterns.md makes a similar claim. No pdlc skill, workflow or repo script calls it. CI runs scripts/run-gates.mjs, which uses checkBridge. Found while building the PDLC architecture explorer. Operator approved the fix in chat on 2026-12-25. Wiring verify into the sweep or CI is out of scope.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 spec-bridge/README.md describes verify as a command run by hand and names no caller that does not exist
- [ ] #2 docs/skill-patterns.md and docs/wiki make no claim that the sweep or CI calls verify
- [ ] #3 The marketplace version is 2.4.1 and all repo gates pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Dispatch one sonnet implementer: correct both passages, bump to 2.4.1, re-ground the wiki.
2. Orchestrator reviews the diff, runs the repo gates, records the dispatch line, sets Done, opens the PR.
<!-- SECTION:PLAN:END -->
