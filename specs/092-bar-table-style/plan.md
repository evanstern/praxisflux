# Plan 092

`.specify/memory/constitution.md` is an unfilled template. This plan is checked against
`docs/principles.md`, `docs/skill-patterns.md` and `lib/toolkit/praxis-design.md`.

## Files (expected; the reproduce step confirms them)

- `explainer/core/diagrams/bar/render.mjs` — `renderTable` wraps its table in `.ex-table`.
- `explainer/scripts/lib/includes.mjs` (`handleDiagram`) and the build code that collects
  pattern CSS — R2, only if pattern CSS is loaded per use.
- `explainer/core/patterns/table/table.css` or `explainer/core/shell/shell.css` — spacing
  between the chart and the table, only if the wrapper's own margin does not serve.
- `explainer/scripts/lib/check.mjs` — only if `rule.chart-without-data-table` needs the
  new wrapper taught to it.
- `explainer/core/diagrams/bar/README.md`, `explainer/core/diagrams/README.md` — the
  contract text for the `html` field.
- `test/explainer/diagrams.test.mjs`, `check.test.mjs` — R5.
- `explainer/skills/explainer/SKILL.md` — `version:` (release phase).

## Method

1. Reproduce on a proof page before any change. Record the computed styles of the bar
   table and of a pattern table on the same page.
2. Write the failing tests. Fix. The tests pass.
3. Re-run the proof in light and dark at 1280px and 375px.

Proof pages and scripts go in the scratch folder
`/private/tmp/claude-501/s/410606641500/scratchpad/proof-0179/`, never in the repo.
Playwright: require `/Users/evanstern/praxisflux-explorer/work/pw/node_modules/@playwright/test`
by absolute path. Do not install it.

## Dispatch

One sonnet implementer for phases 1 and 2. Phase 3 is release plumbing done by the
orchestrator at the task's turn to merge.

## Risks

- The table pattern sets `min-width: 460px` on the table and `thead th` to `position:
  sticky`. Check both inside the `.ex-diagram` figure, which has its own overflow rule.
- `shell.css` holds stamped regions. Do not edit inside one. Run
  `node scripts/sync-shared.mjs --check`.
- Reference fixtures under `test/explainer/fixtures` may hold built bar output; regenerate
  them the way their test documents, never by hand.
