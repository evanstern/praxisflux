---
id: TASK-0164
title: 'grounding-wiki: make wiki-update plan and diff steps work with blob pins'
status: In Progress
assignee: []
created_date: '2026-12-24T17:51:03Z'
updated_date: '2026-12-24T18:11:38Z'
field_updated_at:
  status: '2026-12-24T18:09:48.198Z'
  content: '2026-12-24T18:11:38.471Z'
labels: []
dependencies: []
ordinal: 189000
workflow_history:
  - at: '2026-12-24T17:51:05Z'
    status: To Do
  - at: '2026-12-24T18:09:48Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The wiki-update skill tells the agent to run git diff <pin>..HEAD, which assumes a commit pin. Notes now use blob pins. The gates cli plan command also fails with 'bad object' while pinned sources are uncommitted. Found during TASK-0162.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A test reproduces the 'bad object' failure of the plan command with uncommitted pinned sources
- [ ] #2 The plan command reports such notes without a crash
- [ ] #3 skills/wiki-update/SKILL.md describes the change review step in blob-pin terms
- [ ] #4 The comment in test/install-path.test.mjs is confirmed accurate history; no change (reworded 2026-12-24 with operator sign-off through the sweep runbook)
- [ ] #5 The plugin version is raised and all repo gates pass
- [ ] #6 Spec phase: Reproduce
- [ ] #7 Spec phase: Fix
- [ ] #8 Spec phase: Skill prose
- [ ] #9 Spec phase: Version, wiki and gates
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Spec: specs/080-wiki-update-blob-pins

R1 failing run (pre-commit rejects a red commit, so test and fix commit together): planFreshness on a blob-pinned source with uncommitted changes -> 'fatal: bad object f719efd430d52bcfc8566a43b2eb655688d38871'
<!-- SECTION:NOTES:END -->
