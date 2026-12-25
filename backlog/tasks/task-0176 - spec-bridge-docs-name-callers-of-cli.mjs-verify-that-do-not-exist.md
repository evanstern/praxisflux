---
id: TASK-0176
title: 'spec-bridge: docs name callers of cli.mjs verify that do not exist'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-25T19:08:13Z'
updated_date: '2026-12-25T19:16:20Z'
field_updated_at:
  status: '2026-12-25T19:16:20.680Z'
  assignee: '2026-12-25T19:08:22.711Z'
  content: '2026-12-25T19:16:20.680Z'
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
  - at: '2026-12-25T19:16:20Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-25T19:16:20Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
spec-bridge/README.md says the verify verb is called by the sweep's per-phase loop and CI. docs/skill-patterns.md makes a similar claim. No pdlc skill, workflow or repo script calls it. CI runs scripts/run-gates.mjs, which uses checkBridge. Found while building the PDLC architecture explorer. Operator approved the fix in chat on 2026-12-25. Wiring verify into the sweep or CI is out of scope.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 spec-bridge/README.md describes verify as a command run by hand and names no caller that does not exist
- [x] #2 docs/skill-patterns.md and docs/wiki make no claim that the sweep or CI calls verify
- [x] #3 The marketplace version is 2.4.1 and all repo gates pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Dispatch one sonnet implementer: correct both passages, bump to 2.4.1, re-ground the wiki.
2. Orchestrator reviews the diff, runs the repo gates, records the dispatch line, sets Done, opens the PR.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6
Advisor: phase=unscheduled-pre-work served=claude-fable-5-2 outcome=adopted
Advisor: phase=unscheduled-pre-done served=claude-fable-5-2 outcome=adopted
The header comment in spec-bridge/gates/cli.mjs made the same claim and was corrected too.
Orchestrator re-ran all repo gates on 5762901f: all pass, node --test 1497/1497.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
spec-bridge/README.md, docs/skill-patterns.md and the cli.mjs header comment now say that verify is run by hand and that no skill, hook or CI step calls it. No behavior changed. Released as 2.4.1, with 16 wiki notes re-pinned.
<!-- SECTION:FINAL_SUMMARY:END -->
