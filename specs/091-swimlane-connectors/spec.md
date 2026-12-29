# Spec 091: swimlane connectors cross box labels

Task: TASK-0177. Sweep: `docs/design/explainer-diagram-defects-runbook.md`.

## Problem

`explainer/core/diagrams/swimlanes/render.mjs` draws each arrow from the centre of its
source box to the centre of its target box. It draws the arrows after the boxes. So each
line runs across both box labels and reads as a strikethrough. The arrowhead sits at the
centre of the target box, on top of its label.

## Requirements

- **R1 — edge to edge.** Each connector starts on the border of its source box and ends on
  the border of its target box. Compute the two points where the centre-to-centre line
  leaves the source rectangle and enters the target rectangle. The arrowhead tip sits on
  the target border.
- **R2 — no label crossed.** No connector segment and no arrowhead overlaps the text
  bounding box of the source box or the target box.
- **R3 — third boxes.** A connector may pass a cell that is neither its source nor its
  target. If the straight line crosses the rectangle of such a box, route the connector
  around it with right-angle segments through the gaps between rows and columns. If a safe
  route needs a change to the grid layout, stop and report; do not redesign the layout.
  The example has no such case; cover it with a test fixture.
- **R4 — stable output.** Box positions, box sizes, the view box and the classes stay as
  they are. The `dashed` option still works. The error text for an unknown `from` or `to`
  stays as it is.
- **R5 — tests.** In `test/explainer/diagrams.test.mjs`: (a) a connector between two boxes
  in different lanes starts and ends on the box borders and crosses neither label; (b) a
  connector between two boxes in one lane does the same; (c) a connector whose straight
  line would cross a third box does not cross that box's rectangle. Each test fails before
  the fix.
- **R6 — proof.** A page with the swimlanes `example.json` loads in Chromium in light and
  in dark with no console error and no request to an external host. At 1280px and at 375px
  wide: no connector line or arrowhead intersects the bounding box of any box label. No
  text is under 12px. Connector lines reach 3:1 against the page ground in both modes.
- **R7 — release.** The marketplace version rises by one patch. The `explainer` skill's own
  `version:` rises by one patch. All repo gates pass. Stale wiki notes are re-verified and
  re-pinned.

## Acceptance criteria (card)

1. No connector crosses the text of a box in the swimlanes example, in light and dark — R1, R2, R6.
2. A test covers a connector between two boxes in different lanes — R5.
3. All repo gates pass and the marketplace version rises — R7.

## Out of scope

Connectors in other diagram kinds, unless the fix is a change to the shared `connector`
helper that leaves their output equal. A new swimlanes layout. Labels on connectors.
Changes to suite tokens or `lib/html/base.html`.
