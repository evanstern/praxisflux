# Spec 095: the praxisflux and plugin marks as SVG

Task: TASK-0170. Decision record: `docs/decisions/task-0170-marks.md`. Options:
`docs/design/marks/round-1.html` (the chosen art is in that file).

## Problem

The suite ships one mark: the five-segment ring. The plugins have no mark of their own.
The operator chose an emblem for praxisflux and for each of the eleven plugins.

## Terms

- **Mark**: the ring with an emblem in its centre.
- **Emblem**: the line drawing in the centre, also used alone at small sizes.
- **Stage**: one of ground, plan, build, gate, teach. Ring segments a1 to a5, in that order.

## Requirements

- **R1 — one source file.** Add `lib/html/marks.html`. It holds the twelve marks and the
  twelve emblems as inline SVG, each between its own marker lines
  (`praxisflux:mark-<name>:start` / `:end` and `praxisflux:emblem-<name>:start` / `:end`).
  It holds the CSS between `praxisflux:marks-css:start` / `:end`. The file is a complete
  page that shows every mark at 96px, 32px and 24px and every emblem at 16px, with the
  suite tokens and a light/dark switch.
- **R2 — the art.** Use the chosen option of each pair from `round-1.html`, with the path
  data unchanged. The table in the decision record names each option and its stage.
- **R3 — the mark.** `viewBox="0 0 32 32"`. The five arcs equal the arcs of the
  `praxisflux:mark` region. The emblem group uses `translate(9.5 9.5) scale(0.5417)` and
  `stroke-width="2"`. Classes: `mark` on the `svg`, plus one stage class
  (`mark--ground`, `mark--plan`, `mark--build`, `mark--gate`, `mark--teach`).
- **R4 — the emblem alone.** `viewBox="0 0 24 24"`, the same paths, `stroke-width="2.2"`,
  class `emblem`.
- **R5 — colour.** No `fill`, `stroke` colour or `style` attribute in the SVG. The CSS
  region sets them: arcs `var(--ink)`, the stage segment `var(--accent)`, emblem strokes
  `var(--ink)`, round caps and joins, `fill:none`. The existing `.ring` rules do not change.
- **R6 — accessible.** A mark or emblem next to its name carries `aria-hidden="true"`. The
  file shows one example with `role="img"` and an `aria-label` for use without text.
- **R7 — vendored.** The file reaches every plugin's `lib/` copy the way `lib/html/base.html`
  does. Run the repo's own vendoring step; do not copy by hand.
- **R8 — rules.** Add a section "Plugin marks" to `lib/toolkit/praxis-design.md`: how to
  copy a mark, the stage classes, the rule "full mark at 24px and above, emblem alone
  below 24px", and the accessibility rule. Use simplified technical English.
- **R9 — tests.** A test file `test/marks.test.mjs`: every one of the twelve names has a
  mark region and an emblem region; each mark has five arcs and one stage class that
  matches the decision record; no SVG in the file has a `fill=`, `stroke=` colour or
  `style=` attribute; the file names no external host; the CSS region reads only suite
  tokens for colour.
- **R10 — proof.** `lib/html/marks.html` loads in Chromium in light and in dark with no
  console error and no request to an external host. Measure the contrast of ink and of
  accent against the card ground in both modes: each 3:1 or more. Screenshot both modes.
- **R11 — release.** The marketplace version rises by one patch. All repo gates pass,
  including `sync-shared --check` and `check-docs`. Stale wiki notes are re-verified and
  re-pinned. README or AGENTS.md change only if `check-docs` requires it.

## Acceptance criteria (card)

1. The operator approves an emblem for praxisflux and for each plugin before it is drawn — the decision record.
2. Each mark is inline SVG, takes colour through CSS classes, and follows light and dark — R1 to R5, R10.
3. Each mark stays legible at 16px and ships vendored through lib/ — R4, R7, R8.
4. All repo gates pass and the marketplace version rises — R11.

## Out of scope

A change to any page stamp or to the `praxisflux:mark` and `praxisflux:mark-css` regions.
Use of a plugin mark in a plugin's pages. A favicon. A change to the suite tokens.
