# Tasks 080

## Phase 1: Reproduce
- [x] T001 Failing test: planFreshness on a blob-pinned source with uncommitted changes throws "bad object" (R1)

## Phase 2: Fix
- [x] T002 planFreshness diffs the pinned blob against working-tree content; entry equals the committed case (R2)
- [x] T003 Read-only test: object count unchanged after plan (R3); unreachable-pin and directory-pin behaviour unchanged (R4)

## Phase 3: Skill prose
- [x] T004 wiki-update SKILL.md step 3.1 in blob-pin terms with an exact command; scan wiki-build SKILL.md (R5)
- [x] T005 Confirm test/install-path.test.mjs is unchanged (R6)

## Phase 4: Version, wiki and gates
- [x] T006 Marketplace 1.6.3 and wiki-update skill patch bump (R7)
- [x] T007 Re-verify and re-pin wiki notes that pin changed files; regenerate CAPSULES.md if needed
- [x] T008 All gates in the runbook pass
