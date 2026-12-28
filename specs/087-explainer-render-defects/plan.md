# Plan 087

`.specify/memory/constitution.md` is an unfilled template. This plan is checked against
`docs/principles.md`, `docs/skill-patterns.md` and `lib/toolkit/praxis-design.md`.

## Files (expected; the reproduce step confirms them)

- `explainer/core/diagrams/ladder/render.mjs`, `explainer/core/diagrams/_shared/svg.mjs`,
  `explainer/core/shell/shell.css` — R1. The renderer already returns `minWidth`; a
  `max-width` on the SVG or its figure is the likely fix.
- `explainer/core/patterns/code/code.css`, `code.js`, `explainer/scripts/lib/includes.mjs`
  (the code block renderer) — R2.
- `explainer/scripts/lib/markup.mjs`, `includes.mjs`, the markup reference under
  `explainer/skills/` — R3.
- `test/explainer/diagrams.test.mjs`, `includes.test.mjs`, `markup.test.mjs` or new files — R4.
- `explainer/skills/explainer/SKILL.md` — `version:`.

## Method

1. Reproduce all three on one proof page before any change. Record the measures.
2. One defect at a time: failing test, fix, test passes.
3. Re-run the proof.

## Dispatch

Two sonnet implementers: phases 1 and 2 together (reproduce and fix share one context);
phase 3 is release plumbing done at the task's turn to merge.

## Risks

- `shell.css` holds stamped regions. Do not edit inside a `praxisflux:` region. Run
  `node scripts/sync-shared.mjs --check`.
- A width cap must not break the horizontal-scroll rule for wide diagrams (sequence,
  swimlanes) on narrow screens.
- Reference fixtures under `test/explainer/fixtures` may hold built output; regenerate them
  the way their test documents, never by hand.
