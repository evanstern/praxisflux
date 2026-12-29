# Spec 090: the timeline clips its last label

Task: TASK-0178. Sweep: `docs/design/explainer-diagram-defects-runbook.md`.

## Problem

The timeline diagram (`explainer/core/diagrams/timeline/render.mjs`) clips the label of its
last entry at the right edge. The defect was seen at 1280px wide in the proof page of
TASK-0172, before and after that task's width cap.

The renderer already has a guard for this case. It grows `leftInset` and `rightInset` from
each entry's measured half-width, and `test/explainer/diagrams.test.mjs` covers a wide
caption on the last entry. The page still clips. So the cause is one of these:

- `measure()` in `_shared/text.mjs` returns less than the width the browser draws;
- the guard misses a text group or a state (a `new` or `changed` entry, a panel badge);
- the page clips the SVG (a CSS `overflow`, a `max-width`, or a wrong view box).

## Requirements

- **R1 — find the cause.** Build a proof page with the timeline `example.json` and a second
  timeline with a long label on the first entry and on the last entry. In Chromium, compare
  the bounding box of each text element with the SVG view box and with the visible box of
  the figure. Record which text overflows, by how many pixels, and why.
- **R2 — fix the cause.** No text of a timeline extends past the view box or the visible
  box of its figure, at either end. Fix the cause that R1 names. Do not add a fixed margin
  that hides the defect for one example. If the cause is `measure()`, correct the measure or
  add a safety factor in the timeline's inset rule, and state which in the commit message.
- **R3 — badge.** An entry with a `panel` gets an "i" badge. The badge must not be clipped
  and must not cover a label at either end.
- **R4 — tests.** In `test/explainer/diagrams.test.mjs`: a timeline with a long label on the
  first entry and a long label on the last entry keeps every text extent inside the view
  box. The test fails before the fix when the cause is in the renderer. If the cause is CSS,
  add a test that asserts the fixed rule in the built page.
- **R5 — proof.** The proof page loads in Chromium in light and in dark with no console
  error and no request to an external host. At 1280px and at 375px wide: every text
  bounding box lies inside the visible box of its figure, or inside the figure's scroll
  area when the diagram scrolls. No text is under 12px.
- **R6 — release.** The marketplace version rises by one patch. The `explainer` skill's own
  `version:` rises by one patch. All repo gates pass. Stale wiki notes are re-verified and
  re-pinned.

## Acceptance criteria (card)

1. No timeline label is clipped at 1280px or 375px wide — R1, R2, R3, R5.
2. A test covers a long label on the first and the last event — R4.
3. All repo gates pass and the marketplace version rises — R6.

## Out of scope

Swimlane connectors (TASK-0177). The bar chart table (TASK-0179). Changes to suite tokens
or `lib/html/base.html`. A new timeline layout.
