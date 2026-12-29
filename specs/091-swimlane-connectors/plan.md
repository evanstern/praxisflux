# Plan 091

`.specify/memory/constitution.md` is an unfilled template. This plan is checked against
`docs/principles.md`, `docs/skill-patterns.md` and `lib/toolkit/praxis-design.md`.

## Files

- `explainer/core/diagrams/swimlanes/render.mjs` — record each box rectangle, not only its
  centre; compute the border points; route around a third box.
- `explainer/core/diagrams/_shared/svg.mjs` — the `connector` helper. Add a multi-point
  variant only if R3 needs one. Do not change the output of the existing helper; sequence
  and ladder use it.
- `explainer/core/diagrams/swimlanes/README.md` — state the routing rule.
- `test/explainer/diagrams.test.mjs` — R5.
- `explainer/skills/explainer/SKILL.md` — `version:` (release phase).

## Method

1. Reproduce on a proof page before any change. Record which labels each connector crosses.
2. Write the failing tests. Implement R1 and R2, then R3.
3. Re-run the proof in light and dark at 1280px and 375px.

Proof pages and scripts go in the scratch folder
`/private/tmp/claude-501/s/410606641500/scratchpad/proof-0177/`, never in the repo.
Playwright: require `/Users/evanstern/praxisflux-explorer/work/pw/node_modules/@playwright/test`
by absolute path. Do not install it.

## Dispatch

One sonnet implementer for phases 1 and 2. Phase 3 is release plumbing done by the
orchestrator at the task's turn to merge.

## Risks

- Reference fixtures under `test/explainer/fixtures` may hold built swimlanes output;
  regenerate them the way their test documents, never by hand.
- A vertical connector between rows has only `ROW_GAP` (16px) of free length. The 7px
  arrowhead must stay visible there.
- The "i" badge of a box with a panel sits at a box corner (TASK-0171). A connector must
  not run under it; check the proof.
