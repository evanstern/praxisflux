# Plan 090

`.specify/memory/constitution.md` is an unfilled template. This plan is checked against
`docs/principles.md`, `docs/skill-patterns.md` and `lib/toolkit/praxis-design.md`.

## Files (expected; the reproduce step confirms them)

- `explainer/core/diagrams/timeline/render.mjs` — the inset rule.
- `explainer/core/diagrams/_shared/text.mjs` — `measure()`, only if R1 names it. Other
  diagrams use it; run the whole diagram test file after any change there.
- `explainer/core/shell/shell.css` or the diagram CSS — only if R1 names a CSS clip.
- `test/explainer/diagrams.test.mjs` — R4.
- `explainer/skills/explainer/SKILL.md` — `version:` (release phase).

## Method

1. Reproduce on a proof page before any change. Record the measures (R1).
2. Write the failing test. Fix the cause. The test passes.
3. Re-run the proof in light and dark at 1280px and 375px.

Proof pages and scripts go in the scratch folder
`/private/tmp/claude-501/s/410606641500/scratchpad/proof-0178/`, never in the repo.
Playwright: require `/Users/evanstern/praxisflux-explorer/work/pw/node_modules/@playwright/test`
by absolute path. Do not install it.

## Dispatch

One sonnet implementer for phases 1 and 2 (reproduce and fix share one context). Phase 3 is
release plumbing done by the orchestrator at the task's turn to merge.

## Risks

- `shell.css` holds stamped regions. Do not edit inside a `praxisflux:` region. Run
  `node scripts/sync-shared.mjs --check`.
- A change to `measure()` moves every diagram's layout. Reference fixtures under
  `test/explainer/fixtures` may hold built output; regenerate them the way their test
  documents, never by hand.
- The width cap of TASK-0172 sets the SVG `max-width` from the view box. Keep it.
