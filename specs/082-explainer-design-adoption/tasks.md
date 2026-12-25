# Tasks 082

## Phase 1: Tokens

- [ ] T001 Rewrite every value in `explainer/core/brand/neutral.css` from the R1 table, light and dark
- [ ] T002 Add `test/explainer/suite-brand.test.mjs`: values match the suite region; contrast pairs pass (R2)
- [ ] T003 Update `explainer/core/brand/tokens.json` comments only where they describe the old palette

## Phase 2: Shell

- [ ] T004 Use the suite serif, sans and mono stacks in `explainer/core/shell/shell.css`; no text below 12px
- [ ] T005 Add the stamp line and `{{STAMP}}` to both shell files; fill it in the build with "explainer `<version>`"
- [ ] T006 Add the `SYNCS` entries; run `node scripts/sync-shared.mjs`; `--check` exits 0
- [ ] T007 Update explainer tests that assert the old fonts, colours or shell markup

## Phase 3: Proof and release

- [ ] T008 Build a fixture page; load it in light and dark; one request, no console error; save both screenshots
- [ ] T009 Update `docs/skill-patterns.md` §8 "Adoption status" and the explainer docs that name the old palette
- [ ] T010 Re-verify and re-pin the wiki notes that pin changed files; regenerate `CAPSULES.md` if the gate asks
- [ ] T011 Set the marketplace version to 2.2.0 and raise each edited skill's `version:`; all repo gates pass
