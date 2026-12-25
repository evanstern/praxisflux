# Tasks 084

## Phase 1: Template and gate

- [x] T001 Remove the Google Fonts links and the `ACCENT_*` block from `references/_base.html`
- [x] T002 Remove the Google Fonts allowance from `gates/course.mjs`; update the gate test; add the failing-case test
- [x] T003 Update `build.sh` and `validate.mjs` for the removed placeholders

## Phase 2: Stylesheet

- [x] T004 Rewrite the light and dark token blocks of `references/styles.css` from the R2 table
- [x] T005 Replace literal colours outside the token blocks with tokens; apply the code block rule (R3)
- [x] T006 Add `test/codebase-to-course.suite-tokens.test.mjs`: values match; contrast pairs pass (R6)

## Phase 3: Mark, stamp and rules text

- [ ] T007 Add the stamp line to `references/_footer.html`; add the `SYNCS` entries; `sync-shared --check` exits 0
- [ ] T008 Rewrite the design text in `SKILL.md`, `references/design-system.md` and `references/gotchas.md`; raise the skill `version:`

## Phase 4: Proof and release

- [ ] T009 Build a course in the scratchpad from the new references; the course gate passes; no external request; no console error
- [ ] T010 Save `course-light.png` and `course-dark.png` under `docs/design/praxis-design-system/adoption/`
- [ ] T011 Update `docs/skill-patterns.md` §8, `README.md`, the plugin `README.md`; re-verify and re-pin the wiki notes
- [ ] T012 Set the marketplace version to 2.2.0; all repo gates pass
