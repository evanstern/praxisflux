---
id: TASK-0164
title: 'grounding-wiki: make wiki-update plan and diff steps work with blob pins'
status: Done
assignee: []
created_date: '2026-12-24T17:51:03Z'
updated_date: '2026-12-24T18:18:04Z'
field_updated_at:
  status: '2026-12-24T18:18:04.230Z'
  content: '2026-12-24T18:18:04.230Z'
labels: []
dependencies: []
ordinal: 189000
workflow_history:
  - at: '2026-12-24T17:51:05Z'
    status: To Do
  - at: '2026-12-24T18:09:48Z'
    from: To Do
    status: In Progress
  - at: '2026-12-24T18:14:48Z'
    checked: {ac: [1]}
  - at: '2026-12-24T18:14:49Z'
    checked: {ac: [2]}
  - at: '2026-12-24T18:14:50Z'
    checked: {ac: [3]}
  - at: '2026-12-24T18:14:50Z'
    checked: {ac: [4]}
  - at: '2026-12-24T18:14:51Z'
    checked: {ac: [5]}
  - at: '2026-12-24T18:14:51Z'
    checked: {ac: [6]}
  - at: '2026-12-24T18:14:52Z'
    checked: {ac: [7]}
  - at: '2026-12-24T18:14:52Z'
    checked: {ac: [8]}
  - at: '2026-12-24T18:14:53Z'
    checked: {ac: [9]}
  - at: '2026-12-24T18:18:04Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The wiki-update skill tells the agent to run git diff <pin>..HEAD, which assumes a commit pin. Notes now use blob pins. The gates cli plan command also fails with 'bad object' while pinned sources are uncommitted. Found during TASK-0162.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A test reproduces the 'bad object' failure of the plan command with uncommitted pinned sources
- [x] #2 The plan command reports such notes without a crash
- [x] #3 skills/wiki-update/SKILL.md describes the change review step in blob-pin terms
- [x] #4 The comment in test/install-path.test.mjs is confirmed accurate history; no change (reworded 2026-12-24 with operator sign-off through the sweep runbook)
- [x] #5 The plugin version is raised and all repo gates pass
- [x] #6 Spec phase: Reproduce
- [x] #7 Spec phase: Fix
- [x] #8 Spec phase: Skill prose
- [x] #9 Spec phase: Version, wiki and gates
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Spec: specs/080-wiki-update-blob-pins

R1 failing run (pre-commit rejects a red commit, so test and fix commit together): planFreshness on a blob-pinned source with uncommitted changes -> 'fatal: bad object f719efd430d52bcfc8566a43b2eb655688d38871'

Diff mechanism: git diff [--numstat|-U0] <pinned blob> -- <path> (blob vs working-tree file). Chosen as the first plan candidate git accepts: no temp file, writes no object, leaves the index byte-identical (tested), and matches the committed case's counts and lines.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Orchestrator review 2026-12-24: read the fix, skill and test diff against R1-R7; re-ran node --test (1444 pass, 0 fail), check-docs, sync-version --check (1.6.3), check-version-bump, wiki freshness, migrate-pins --check. test/install-path.test.mjs unchanged.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
planFreshness now diffs each pinned blob against the working-tree file, so plan no longer fails with 'bad object' on uncommitted pinned sources and stays read-only. Three tests cover the crash, equality with the committed case, and read-only behaviour. wiki-update step 3.1 gives the blob-pin diff command. Version 1.6.3; wiki-update skill 0.4.2.
<!-- SECTION:FINAL_SUMMARY:END -->
