# Plan 084

Checked against `docs/principles.md`, `docs/skill-patterns.md` §8 and
`lib/toolkit/praxis-design.md`.

## Approach

1. **Template and gate.** Remove the font links and the `ACCENT_*` block from
   `references/_base.html`. Remove the Google Fonts mask from `gates/course.mjs`. Update
   `test/codebase-to-course.course-gate.test.mjs`: the fixture loads no font host; a new case
   fails on a Google Fonts link. Update `build.sh` and `validate.mjs` for the removed
   placeholders.
2. **Stylesheet.** Rewrite the token blocks of `references/styles.css` from the R2 table.
   Replace every literal colour outside the token blocks with a token. Apply R3 to the code
   block and the syntax colours. Add `test/codebase-to-course.suite-tokens.test.mjs` for R6.
3. **Mark, stamp and rules text.** Add the stamp line to `_footer.html`. Add the `SYNCS`
   entries and run `node scripts/sync-shared.mjs`. Rewrite the design text in `SKILL.md`,
   `references/design-system.md` and `references/gotchas.md`.
4. **Proof and release.** Copy `docs/course/modules/` and `docs/course/briefs/` to the
   scratchpad. Build a course there with the new references. Run the course gate. Load it in
   light and dark with Playwright at
   `/Users/evanstern/praxisflux-explorer/work/pw/node_modules/@playwright/test`. Save the
   screenshots. Update §8, the READMEs, the wiki notes and the versions.

## Risks

- Module HTML in a built course may carry a literal warm colour. That is content of an old
  build, not a template defect. Record it; do not edit `docs/course/`.
- `scripts/run-gates.mjs` defaults to `docs/course`. CI does not run it on this repo. If a
  repo test or hook does run the course gate on `docs/course/`, stop and report.
- The stamp version needs a source at build time. Read it from the plugin manifest in `build.sh`.
- The version files are a shared hotspot. Set the version last.

## Version

Marketplace 2.1.0 → 2.2.0 on the branch. The orchestrator raises it to 2.4.0 at merge time.
