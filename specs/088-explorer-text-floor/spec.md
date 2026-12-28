# Spec 088: explorer diagram text stays at 12px or more

Task: TASK-0173. Sweep: `docs/design/design-followups-runbook.md`. Operator ruling
(2026-12-28): "Minimum scale, then pan".

## Problem

`references/site-spec.md` says that nothing is under 12px. It also says that the System
diagram (`s`, about 1800 units wide) scales to the stage width with no horizontal scroll.
On a stage 1200px wide the scale is about 0.67, so a 12.5-unit label renders near 8px. The
Intermediate (`i`) and Technical (`t`) diagrams keep a minimum width and scroll, but that
width is a fixed number, not derived from the text size. The Overview map scales its labels
up on narrow maps, with no floor stated in pixels.

## Requirements

- **R1 — one rule for every level.** `site-spec.md` states: the page never renders a
  diagram at a scale that puts its smallest text under 12 CSS pixels. Minimum scale =
  12 ÷ (smallest font size in the diagram, in diagram units). The diagram's minimum rendered
  width = its natural width × minimum scale.
- **R2 — then pan.** When the stage is narrower than the minimum rendered width, the stage
  scrolls horizontally. This now applies to `s` too. The page itself still never scrolls
  horizontally. The fixed widths for `i` and `t` (1250px, 1500px) become lower bounds: the
  minimum width is the larger of the fixed width and the R1 width.
- **R3 — the user can tell.** A stage that scrolls shows a visible cue and is reachable by
  keyboard: `tabindex="0"`, a `role` and an accessible name, and arrow keys scroll it. The
  spec names the cue (for example an edge fade made with suite tokens). The tour and "Show
  on map" already scroll lit boxes into view; the spec extends that rule to `s` selections.
- **R4 — Overview.** The Overview label rule keeps its formula and gains the floor: after
  scaling, no label is under 12px; when the formula cannot reach it, the map takes a
  minimum width and its stage scrolls.
- **R5 — downloads unchanged.** The draw.io and PNG downloads of `s` keep their natural
  size. `drawio-export.md` changes only if it restates the old rule.
- **R6 — layout guidance.** `diagram-layout.md` replaces "Must fit the page width" and "It
  scales to fit the page width" for `s` with the new rule. It tells the diagram agent the
  smallest font size it may use in diagram units, so the minimum scale stays near 1.
- **R7 — verification.** `verification.md` tells the verifier to measure the rendered size
  of every text element on every level at 1280px wide and at 375px wide, and to report any
  under 12px as a major finding owned by the builder. `scripts/shoot.mjs` runs that measure
  and prints the count per level.
- **R8 — gate and tests.** A test covers the `shoot.mjs` measure function, or the site gate,
  whichever holds the new check. Existing tests that assert the old text are updated.
- **R9 — release.** The skill's `version:` rises by one patch. The marketplace version
  rises by one patch. All repo gates pass. Stale wiki notes are re-verified and re-pinned.

## Acceptance criteria (card)

1. No diagram label renders under 12px at 1280px wide on Intermediate, Technical and System — R1, R2.
2. The verification reference tells the verifier to measure rendered label size — R7.
3. All repo gates pass and the marketplace version rises — R9.

## Out of scope

Rebuilding the praxisflux explorer site outside the repo. Image rules (TASK-0174, merged).
