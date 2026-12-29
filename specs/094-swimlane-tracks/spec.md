# Spec 094: rerouted swimlane connectors lie on top of each other

Task: TASK-0181. Sweep: `docs/design/swimlanes-followups-runbook.md`.

## Problem

`route()` in `explainer/core/diagrams/swimlanes/render.mjs` sends a connector around a
third box through the middle of the gap between rows and the middle of the gap between
columns. Every rerouted connector that uses a gap uses the same middle line. Every
rerouted connector that leaves one box edge leaves from the same middle point. So two
rerouted connectors can draw one line, and the reader cannot tell them apart.

## Terms

- **Row gap**: the 16px space between two lanes (`ROW_GAP`).
- **Column gap**: the 20px space between the boxes of two columns (2 × `BOX_MARGIN`).
- **Track**: one line inside a gap, parallel to the gap, that one connector uses.
- **Port**: the point on a box edge where a connector starts or ends.

## Requirements

- **R1 — tracks.** Each rerouted connector that runs along a gap gets its own track in that
  gap. Tracks in one gap are at least 4px apart and at least 3px from the nearest box edge.
  One connector alone in a gap keeps the middle track, so a diagram with one rerouted
  connector does not change.
- **R2 — ports.** Rerouted connectors that start or end on the same edge of one box get
  separate ports, at least 6px apart, centred on the edge. A port stays 8px or more from
  the box corner. One connector alone on an edge keeps the middle port.
- **R3 — no shared length.** No two connector segments from different connectors overlap
  along their length. Two connectors may cross at a right angle.
- **R4 — capacity.** A row gap holds 3 tracks and a column gap holds 4 tracks at these
  distances. When a gap needs more tracks than it holds, the extra connectors share the
  last track. The build does not fail. The README states this limit.
- **R5 — stable output.** Straight connectors (not rerouted) do not change. Box positions,
  box sizes, the view box and the column headers do not change. No connector crosses the
  text of a box or a column header. The result is the same on every run for the same data:
  assign tracks in the order of `data.arrows`.
- **R6 — tests.** In `test/explainer/diagrams.test.mjs`: (a) two rerouted connectors that
  share one row gap have horizontal segments at different y, 4px or more apart; (b) two
  rerouted connectors from the same edge of one box have different ports; (c) one rerouted
  connector alone gives the same path as before this change; (d) in the four-connector
  fixture no two segments from different connectors overlap along their length. Tests (a),
  (b) and (d) fail before the fix.
- **R7 — proof.** The second diagram of the TASK-0177 proof (four connectors from one box)
  and the swimlanes `example.json` load in Chromium in light and in dark with no console
  error and no request to an external host. At 1280px: count the pairs of segments that
  overlap along their length, before and after. After must be 0. No connector intersects
  the bounding box of a box label or a column header. Each arrowhead is visible.
- **R8 — release.** The marketplace version rises by one patch. The `explainer` skill's own
  `version:` rises by one patch. All repo gates pass. Stale wiki notes are re-verified and
  re-pinned.

## Acceptance criteria (card)

1. No two connector segments overlap along their length in a diagram with four rerouted connectors — R1, R2, R3, R7.
2. No connector crosses the text of a box — R5, R7.
3. A test covers two rerouted connectors that share one gap — R6.
4. All repo gates pass and the marketplace version rises — R8.

## Out of scope

Wider gaps, a new grid, curved connectors, connector labels. If the distances in R1 and R2
cannot hold inside the present gaps and box sizes, stop and report; do not change
`ROW_GAP`, `BOX_MARGIN`, `COL_WIDTH` or the box sizes.
