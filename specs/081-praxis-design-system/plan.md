# Plan 081

Checked against `docs/principles.md`, `docs/skill-patterns.md` and the constraints C1–C7 in
`docs/decisions/task-0165-praxis-design-system.md`.

## Approach

`lib/html/base.html` is already the canonical token source. `scripts/sync-shared.mjs` already
stamps its `praxisflux:tokens` and `praxisflux:theme` regions into the educate deck template.
`scripts/sync-lib.mjs` already vendors `lib/` into every plugin. The foundation reuses all
three. It adds no new distribution mechanism (C6).

1. **Tokens.** Replace the values in the `praxisflux:tokens` region with the Neutral grey
   palette from the reference file. Add the new names from spec R2. Keep the four blocks:
   light `:root`, dark `@media`, `[data-theme="dark"]`, `[data-theme="light"]`.
2. **Base styles.** Edit the rules below the region for R3. Replace any literal colour with
   a token.
3. **Mark and stamp.** Add the `praxisflux:mark-css`, `praxisflux:mark`,
   `praxisflux:stamp-css` and `praxisflux:stamp` regions to `base.html`. Copy the ring geometry from the reference file. Give segments CSS classes for
   stroke colour (C5). Add the regions to the `SYNCS` entry for `base.html` and to the
   educate deck template.
4. **Toolkit module.** Write `lib/toolkit/praxis-design.md`. Follow the toolkit rules in
   `docs/skill-patterns.md` §8: optional enhancer, one-line fallback in each referencing skill.
5. **Contrast test.** Add `test/design-tokens.test.mjs`. Parse the region, compute WCAG
   contrast, assert the pairs in spec R6 for both modes. Assert the region holds no URL.
6. **Consumers.** Run `node scripts/sync-shared.mjs` and `node scripts/sync-lib.mjs`. Fix what
   the educate and research tests and gates report. Build one educate deck and one research
   artifact page from existing fixtures. Load each in Chromium in light and dark. Save
   screenshots to `docs/design/praxis-design-system/adoption/`.
7. **Docs and release.** Rewrite the "Design policy" paragraph of `docs/skill-patterns.md` §8.
   Bump versions through `scripts/sync-version.mjs`. Re-pin wiki notes through the
   wiki-update plan loop. Run every gate.

## Risks

- A research or educate test may assert an old hex value. Change the assertion only when it
  encodes the old palette, not a behaviour.
- `--accent2` has callers that expect a second accent. It maps to `--series-3` so those
  callers keep a distinct colour.
- The reference file's contrast figures were computed, not sampled. The R6 test is the check.

## Constraint check

| Constraint | How the plan keeps it |
|---|---|
| C1 no external load | System stacks only; the test asserts no URL in the region. |
| C2 light and dark | The four-block contract is kept. |
| C3 contrast, 12px, focus, motion | R3 and the R6 test. |
| C4 colour through custom properties | R3 removes literal colour outside the region. |
| C5 no `var()` in SVG attributes | The mark takes colour through CSS classes. |
| C6 independently installable | Vendored through `lib/`; no runtime lookup. |
| C7 status, later, series | New tokens in R2. |

## Tier

sonnet (`claude-sonnet-5-6`). The spec settles the judgment calls. Dispatch one implementer
per phase of `tasks.md`.

## Screenshots

Playwright is installed at `/Users/evanstern/praxisflux-explorer/work/pw/node_modules/@playwright/test`.
Require it by absolute path. Do not install it into the repo.
