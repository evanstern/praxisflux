# Spec 092: the data table under a bar chart has no style

Task: TASK-0179. Sweep: `docs/design/explainer-diagram-defects-runbook.md`.

## Problem

`explainer/core/diagrams/bar/render.mjs` returns a bare `<table>` next to its chart. The
build puts it after the SVG inside the `.ex-diagram` wrapper. The explainer's table styles
(`explainer/core/patterns/table/table.css`) apply only inside a `.ex-table` wrapper. So the
data table renders with browser defaults: no spacing, no rules, columns that run together.

## Requirements

- **R1 — use the table pattern.** The bar chart data table renders with the same styles as
  the explainer table pattern: the `.ex-table` wrapper, its header row, its cell padding
  and its rules. Reuse the pattern's classes. Do not copy its rules into a second place.
- **R2 — the styles are present.** Find out how a page gets `table.css`. If a page loads a
  pattern's CSS only when the page uses that pattern, a page with a bar chart and no other
  table must still get the table styles. Fix that through the build's own mechanism for
  pattern CSS, and state the mechanism in the commit message.
- **R3 — fit under the chart.** The table sits below the chart with clear space between
  them. It is no wider than the figure. At 375px wide the table scrolls inside its own
  wrapper and the page does not scroll sideways. The numeric value column is easy to scan:
  align values to the right or keep them left as the pattern does; choose one and state it.
- **R4 — keep the data contract.** The table stays a real `<table>` with a `<caption>`,
  `<th scope="col">` and `<th scope="row">`. The check rule
  `rule.chart-without-data-table` still finds it. The "Status" column and the "New" value
  stay.
- **R5 — tests.** In `test/explainer/diagrams.test.mjs` or a new file: the bar renderer's
  `html` holds the wrapper class; a built page with only a bar chart contains the table
  pattern's CSS; the check rule passes on that page. Each new assertion fails before the fix.
- **R6 — proof.** A page with the bar `example.json`, in a horizontal and a vertical
  variant, loads in Chromium in light and in dark with no console error and no request to
  an external host. At 1280px and 375px: every text pair in the table reaches 4.5:1; no
  text is under 12px; the page has no horizontal scroll; the computed padding and border
  of the bar table's cells equal those of a table built from the table pattern on the same
  page.
- **R7 — release.** The marketplace version rises by one patch. The `explainer` skill's own
  `version:` rises by one patch. All repo gates pass. Stale wiki notes are re-verified and
  re-pinned.

## Acceptance criteria (card)

1. The bar chart data table matches the explainer table pattern in light and dark — R1, R2, R3, R6.
2. Every text pair in the table reaches 4.5:1 and no text is under 12px — R6.
3. All repo gates pass and the marketplace version rises — R7.

## Out of scope

The bar chart SVG. A new table design. Changes to suite tokens, `lib/html/base.html` or a
`praxisflux:` stamped region. If a text pair cannot reach 4.5:1 with an existing token,
stop and report; do not invent a colour.
