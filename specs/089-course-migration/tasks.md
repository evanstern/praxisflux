# Tasks 089

## Phase 1: Build script and procedure

- [x] T001 Failing test for the version record: written on refresh, read standalone, exit 1 with both names (R2, R5)
- [x] T002 build.sh: .c2c-version write, read, and the named failure (R2)
- [x] T003 gotchas.md: "Migrate a course built before 2.4.0"; SKILL.md points to it (R1)

## Phase 2: Migrate the built courses

- [x] T004 Failing test: the course gate on docs/course and each docs/courses/* (R5)
- [x] T005 Migrate and rebuild docs/course and the 21 courses under docs/courses (R3)
- [x] T006 Text diff shows no content change in any course (R6)

## Phase 3: Contrast

- [ ] T007 Measure every text pair in every course, light and dark; fix pairs under 4.5:1 with course tokens (R4)

## Phase 4: Release

- [ ] T008 Light and dark screenshots of docs/course and one docs/courses course, before and after
- [ ] T009 Skill version 0.2.1, marketplace patch bump, wiki re-pins, all gates pass (R7)
