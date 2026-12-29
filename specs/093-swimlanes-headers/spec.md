# Spec 093: the swimlanes diagram does not draw its column headers

Task: TASK-0180. Sweep: `docs/design/swimlanes-followups-runbook.md`.

## Problem

`explainer/core/diagrams/swimlanes/render.mjs` wraps each column label, measures it, and
reserves a header band above the first lane. It never emits the label text. The reader
sees lanes with no column names.

## Requirements

- **R1 — draw the headers.** Each column label shows centred over its column, inside the
  reserved header band. Use the wrapped lines the renderer already computes. Use bold
  weight, as the lane labels do.
- **R2 — stable layout.** Box positions, box sizes, connectors and the view box stay as
  they are. If the reserved band cannot hold a two-line header, grow the band and state
  the new height in the commit message.
- **R3 — readable.** Header text is 12px or more. It reaches 4.5:1 against the figure
  ground in light and in dark. No header text leaves the view box. No connector and no
  "i" badge covers a header.
- **R4 — tests.** In `test/explainer/diagrams.test.mjs`: the output of the example holds
  each column label as text; a two-line header stays inside the view box and above the
  first lane's boxes. Each test fails before the fix.
- **R5 — proof.** A page with the swimlanes `example.json` and a second swimlanes diagram
  with a two-line column label loads in Chromium in light and in dark with no console
  error and no request to an external host. Checked at 1280px and at 375px wide.
- **R6 — release.** The marketplace version rises by one patch. The `explainer` skill's own
  `version:` rises by one patch. All repo gates pass. Stale wiki notes are re-verified and
  re-pinned.

## Acceptance criteria (card)

1. Each column label of the swimlanes example shows over its column, in light and dark — R1, R5.
2. No header text is under 12px and each header text pair reaches 4.5:1 — R3.
3. A test asserts that the output holds each column label — R4.
4. All repo gates pass and the marketplace version rises — R6.

## Out of scope

Connector tracks (TASK-0181). Column separators or lane bands. Changes to suite tokens or
`lib/html/base.html`.
