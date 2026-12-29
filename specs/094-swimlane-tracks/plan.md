# Plan 094

`.specify/memory/constitution.md` is an unfilled template. This plan is checked against
`docs/principles.md`, `docs/skill-patterns.md` and `lib/toolkit/praxis-design.md`.

## Files

- `explainer/core/diagrams/swimlanes/render.mjs` — `route()` and the arrow loop. Route in
  two passes: first decide which connectors are rerouted and which gap and edge each uses;
  then assign tracks and ports per gap and per edge; then build the points.
- `explainer/core/diagrams/swimlanes/README.md` — the track rule and the capacity limit.
- `test/explainer/diagrams.test.mjs` — R6.
- `explainer/skills/explainer/SKILL.md` — `version:` (release phase).

## Method

1. Reproduce on the proof page; count overlapping segment pairs.
2. Failing tests, then the two-pass routing.
3. Proof re-run in light and dark at 1280px; also view at 375px.

Proof files go in `/private/tmp/claude-501/s/410606641500/scratchpad/proof-0181/`, never in
the repo. Playwright: require
`/Users/evanstern/praxisflux-explorer/work/pw/node_modules/@playwright/test` by absolute path.

## Dispatch

One sonnet implementer for phases 1 and 2. Phase 3 is release plumbing done by the
orchestrator.

## Risks

- A track near a box edge puts an arrowhead stroke close to the border; keep the 7px
  arrowhead clear of the neighbouring box.
- A vertical segment in a column gap passes the rows between source and target. It must
  stay inside the gap for its whole length.
- Reference fixtures under `test/explainer/fixtures` may hold built swimlanes output;
  regenerate them the way their test documents, never by hand.
