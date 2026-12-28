# Plan 088

`.specify/memory/constitution.md` is an unfilled template. This plan is checked against
`docs/principles.md`, `docs/skill-patterns.md` and `lib/toolkit/praxis-design.md`.

## Files

Under `architecture-explorer/`:

- `skills/architecture-explorer/references/site-spec.md` — R1 to R4. The builder agent writes
  the site from this file; the rule must be exact enough to implement without a question.
- `skills/architecture-explorer/references/diagram-layout.md` — R6.
- `skills/architecture-explorer/references/verification.md` — R7.
- `skills/architecture-explorer/references/drawio-export.md` — R5, only if needed.
- `scripts/shoot.mjs` — R7. Keep the measure as an exported pure function plus a small
  in-page evaluate call, so a test can import it.
- `skills/architecture-explorer/SKILL.md` — `version:`; the Phase 5 screenshot checklist
  line "the System view fits the width" changes to match.
- `test/architecture-explorer-*.test.mjs` — R8.

## Method

There is no reference site in the repo; the builder writes each site from the spec. Prove
the rule with a throwaway page kept outside the repo: an SVG 1800 units wide with 12.5-unit
text inside a stage, built to the new site-spec text. Run the new `shoot.mjs` measure on it
at 1280px and 375px. An existing built site at `/Users/evanstern/praxisflux-explorer/site/`
may be read to see current behaviour. Do not change it.

## Writing rules

The reference files are procedures. One instruction per sentence, imperative, active voice,
about 20 words at most. One name per concept: "minimum scale", "stage".

## Dispatch

Two sonnet implementers: phase 1; phase 2. Phase 3 is release plumbing at the task's turn
to merge.

## Risks

- TASK-0174 changed `verification.md` and `SKILL.md` on main. This branch is cut after that
  merge.
- The DOM contract in `site-spec.md` is load-bearing for `shoot.mjs` and the site gate. Add
  attributes; rename nothing.
