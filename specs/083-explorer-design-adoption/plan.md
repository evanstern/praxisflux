# Plan 083

Checked against `docs/principles.md`, `docs/skill-patterns.md` §8 and
`lib/toolkit/praxis-design.md`.

## Approach

1. **References.** Rewrite `references/themes.md` (R1, R2, R5). Edit `references/site-spec.md`
   (R3, R4): replace "Light theme only", the dark header band, the yellow lit tile and every
   colour named by the old variables. Edit `images.md` and `drawio-export.md` (R6). Edit
   `SKILL.md` where it names the theme question or the old palette. Take the `.dg-*` and
   `.ax-*` rules in the reference file as the model for the wording.
2. **Verification and gate.** Edit `references/verification.md` and
   `architecture-explorer/scripts/shoot.mjs` (R7). Add the gate test (R8) to
   `test/architecture-explorer-site-gate.test.mjs`. Change `gates/site.mjs` only if the test
   shows a false failure.
3. **Proof and release.** Build one site to the new spec in the scratchpad. Use the data and
   images of the existing run at `/Users/evanstern/praxisflux-explorer/site/` (copy `data.js`
   and `img/`; do not edit that folder). Write `index.html` and `app.js` from the updated
   `site-spec.md`. Run the site gate and `shoot.mjs`. Save the two screenshots. Update §8,
   the wiki notes and the versions.

## Risks

- The builder brief is prose. A rule the spec states twice with different words produces two
  results. Use one name per element.
- Existing images are blue. The proof site may show blue images on the grey ground. Record
  that in the report; do not regenerate images.
- The version files are a shared hotspot. Set the version last.

## Version

Marketplace 2.1.0 → 2.2.0 on the branch. The orchestrator raises it to 2.3.0 at merge time.
