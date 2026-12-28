# Spec 085: the diagram info badge never covers a label

Task: TASK-0171. Sweep: `docs/design/design-followups-runbook.md`.

## Problem

`explainer/core/patterns/info/info.js` (`addDiagramBadges`) adds a round "i" badge to each
SVG node that carries `data-info-target`. It places the badge at a fixed corner of the
node's bounding box. In a sequence diagram a step's bounding box ends where its label ends,
so the badge covers the last characters of a long label.

## Requirements

- **R1 — pure placement function.** Move the placement maths into one pure function. Its
  inputs: the node box, the boxes of the node's text elements, the badge radius, and the SVG
  view box. Its output: the badge centre. The function uses no DOM.
- **R2 — no overlap.** The function returns the first candidate position whose circle
  intersects no text box and lies inside the view box. Candidate order: the current corner,
  then right of the node box, then above the corner, then left of the node box. If every
  candidate fails, it returns the candidate with the smallest overlap area.
- **R3 — room to the right.** `explainer/core/diagrams/sequence/render.mjs` leaves enough
  right margin in its view box for a badge beside the longest label. Other renderers change
  only if the proof step shows an overlap in them.
- **R4 — test.** A test in `test/explainer/` covers the function: the long-label case, the
  short-label case (position unchanged), and the edge-of-view-box case.
- **R5 — proof.** A sequence diagram with a label of 60 characters or more shows no overlap
  at 1280px and at 375px wide, in light and in dark. The check measures the badge box
  against every text box in the diagram.
- **R6 — release.** The marketplace version rises by one patch. The `explainer` skill's own
  `version:` rises by one patch. All repo gates pass. Stale wiki notes are re-verified and
  re-pinned.

## Acceptance criteria (card)

1. No badge overlaps a label at 1280px and 375px wide — R2, R3, R5.
2. A test covers the long-label case — R4.
3. All repo gates pass and the marketplace version rises — R6.

## Out of scope

Ladder diagram size, code blocks and `x-example` (TASK-0172).
