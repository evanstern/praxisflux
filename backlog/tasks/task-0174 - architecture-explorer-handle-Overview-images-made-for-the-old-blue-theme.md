---
id: TASK-0174
title: 'architecture-explorer: handle Overview images made for the old blue theme'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-25T11:47:39Z'
updated_date: '2026-12-28T17:31:47Z'
field_updated_at:
  status: '2026-12-28T17:31:47.419Z'
  assignee: '2026-12-28T17:09:59.112Z'
  content: '2026-12-28T17:31:47.419Z'
labels: []
dependencies: []
ordinal: 199000
workflow_history:
  - at: '2026-12-25T11:47:40Z'
    status: To Do
  - at: '2026-12-28T17:09:59Z'
    from: To Do
    status: In Progress
  - at: '2026-12-28T17:31:47Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design adoption sweep (TASK-0168, PR 178). A site that reuses images made for the old blue and yellow theme clashes with the neutral grey ground. Area: architecture-explorer/skills/architecture-explorer/references/images.md and themes.md. Write the rule for a partial run: tell the user that the old images do not match, and offer to make the images again. Image generation stays on the provider the user chose.

Spec: specs/086-explorer-old-theme-images
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 images.md states when existing images count as old-theme and what the skill offers the user
- [x] #2 The image brief asks for a neutral ground that matches the suite tokens
- [x] #3 All repo gates pass and the marketplace version rises
- [x] #4 Spec phase: Reference rules
- [x] #5 Spec phase: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/design-followups-runbook.md. Worktree .worktrees/task-0174, branch task-0174-explorer-old-theme-images.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Spec 086 R1 and R3 clarified after the implementer's report: the Theme ground line is written only when every image is made; a kept old-theme image set is recorded in intake.md.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
images.md defines an old-theme image set and records the theme ground in the image brief; SKILL.md tells the orchestrator to ask the user before making images again and to record a keep choice; verification.md reports the set as a minor finding. Skill 0.2.1, released as 2.4.3.
<!-- SECTION:FINAL_SUMMARY:END -->
