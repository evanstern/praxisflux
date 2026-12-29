# Plan 093

`.specify/memory/constitution.md` is an unfilled template. This plan is checked against
`docs/principles.md`, `docs/skill-patterns.md` and `lib/toolkit/praxis-design.md`.

## Files

- `explainer/core/diagrams/swimlanes/render.mjs` — emit `headerLineSets` with `textLines`.
- `explainer/core/diagrams/swimlanes/README.md` — say that headers are drawn.
- `test/explainer/diagrams.test.mjs` — R4.
- `explainer/skills/explainer/SKILL.md` — `version:` (release phase).

## Method

1. Proof page before the change; screenshot.
2. Failing tests, then the fix.
3. Proof re-run in light and dark at 1280px and 375px.

Proof files go in `/private/tmp/claude-501/s/410606641500/scratchpad/proof-0180/`, never in
the repo. Playwright: require
`/Users/evanstern/praxisflux-explorer/work/pw/node_modules/@playwright/test` by absolute path.

## Dispatch

One sonnet implementer for phases 1 and 2. Phase 3 is release plumbing done by the
orchestrator.

## Risks

- Reference fixtures under `test/explainer/fixtures` may hold built swimlanes output;
  regenerate them the way their test documents, never by hand.
- A rerouted connector that leaves the top of a first-lane box runs in the space under the
  header band. Check that it does not touch header text.
