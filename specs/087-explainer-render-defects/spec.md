# Spec 087: three explainer render defects

Task: TASK-0172. Sweep: `docs/design/design-followups-runbook.md`.

## Problem

The design adoption sweep (PR 177) recorded three small defects in explainer pages.

1. **Ladder diagram size.** `explainer/core/diagrams/ladder/render.mjs` draws a narrow
   diagram (about 230 to 400 units wide). On a page 1280px wide the SVG stretches to the
   column width, so each rung and its text render far larger than body text.
2. **Code block first line.** The first line of a code block starts at a different
   horizontal position from the lines below it.
3. **Bare `<` in `x-example`.** An `<x-example>` whose code text holds a bare `<` (for
   example `if (a < b)`) makes the build fail, or drops text.

## Requirements

- **R1 — ladder width.** A ladder diagram renders no wider than its own natural width
  (1 unit = 1 CSS pixel). It still shrinks on a narrow screen. Its text renders at the
  generator's text size when the column is wide enough, and never under 12px at 375px wide.
  Apply the same cap to any other diagram kind that the proof shows stretched beyond its
  natural width.
- **R2 — code block alignment.** Every line of a code block starts at the same horizontal
  position. Find the cause first (leading whitespace or a newline after the opening tag, a
  first-line style, or an inline element before the first line). Fix the cause, not the symptom.
- **R3 — bare `<`.** One of these two, chosen by what the markup parser can do safely:
  (a) the build accepts a bare `<` in `x-example` code text and shows it as written; or
  (b) the build stops with an error that names the file, the line, and the fix (`&lt;`).
  Prefer (a) when the parser can tell code text from a tag without guessing. The markup
  reference documents the rule.
- **R4 — tests.** One test per defect in `test/explainer/`: ladder output carries the width
  cap; a built code block has no leading text node or style that offsets line one; an
  `x-example` with a bare `<` builds (a) or fails with the named error (b).
- **R5 — proof.** A page with a ladder diagram, a code block of three or more lines, and an
  `x-example` with a bare `<` loads in Chromium in light and in dark with no console error.
  Measure: ladder rendered width ≤ natural width at 1280px; the left edge of each code line
  equal within 0.5px; no text under 12px at 1280px or 375px.
- **R6 — release.** The marketplace version rises by one patch. The `explainer` skill's own
  `version:` rises by one patch. All repo gates pass. Stale wiki notes are re-verified and
  re-pinned.

## Acceptance criteria (card)

1. The ladder diagram fits its column at 1280px wide and no text is under 12px — R1, R5.
2. The first line of a code block aligns with the other lines — R2, R5.
3. An x-example with a bare < builds, or the build names the fix — R3.
4. All repo gates pass and the marketplace version rises — R6.

## Out of scope

Badge placement (TASK-0171, merged). Changes to suite tokens or `lib/html/base.html`.
