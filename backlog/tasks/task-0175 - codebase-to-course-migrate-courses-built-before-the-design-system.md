---
id: TASK-0175
title: 'codebase-to-course: migrate courses built before the design system'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-25T11:47:40Z'
updated_date: '2026-12-28T17:14:04Z'
field_updated_at:
  status: '2026-12-28T17:10:01.335Z'
  assignee: '2026-12-28T17:10:01.335Z'
  content: '2026-12-28T17:14:04.596Z'
labels: []
dependencies: []
ordinal: 200000
workflow_history:
  - at: '2026-12-25T11:47:42Z'
    status: To Do
  - at: '2026-12-28T17:10:01Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the design adoption sweep (TASK-0169, PR 179). Three defects. 1. Module HTML written for the old theme carries literal colours that reach only 3.3 to 4.4:1 on the new ground. 2. Courses built before 2.4.0 fail the new course gate until their Google Fonts links are removed. This includes docs/course/ and docs/courses/ in this repo. No CI job gates them. 3. A rebuild without C2C_REFERENCES or CLAUDE_PLUGIN_ROOT stamps no version. Area: codebase-to-course/skills/codebase-to-course/references/build.sh, gotchas.md, codebase-to-course/gates/course.mjs, docs/course/, docs/courses/.

Spec: specs/089-course-migration
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The skill documents how to migrate an old course: remove external font links and replace literal colours with suite tokens
- [ ] #2 The courses in docs/course/ and docs/courses/ pass the course gate, and every text pair reaches 4.5:1
- [ ] #3 A rebuild with no plugin root set stamps the version, or fails with a message that names the variable to set
- [ ] #4 All repo gates pass and the marketplace version rises
- [ ] #5 Spec phase: Build script and procedure
- [ ] #6 Spec phase: Migrate the built courses
- [ ] #7 Spec phase: Contrast
- [ ] #8 Spec phase: Release
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sweep: docs/design/design-followups-runbook.md. Worktree .worktrees/task-0175, branch task-0175-course-migration.
<!-- SECTION:NOTES:END -->
