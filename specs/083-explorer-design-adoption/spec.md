# Spec 083: architecture-explorer adopts the praxis design system

Task: TASK-0168. Status: signed off under `docs/design/design-adoption-runbook.md` (operator,
2026-12-25, in chat: "Sign off, run it"). Parent decisions: spec 081, D1, D2, D4 and D6.
Reference file: `docs/design/praxis-design-system/round-2/d-hybrid.html`, Architecture-explorer
surface (`.ax-*` and `.dg-*` classes), Ground switch on "Neutral grey".

## Problem

The explorer site is light only. Its Neutral theme is blue with a yellow `--accent`. A builder
agent writes each site from `references/site-spec.md` and `references/themes.md`, so those two
files are the design surface. They do not state the suite palette.

## Requirements

- **R1 — Theme tokens.** `references/themes.md` states the Neutral theme as the suite tokens,
  with the suite names and the light and dark values from the `praxisflux:tokens` region of
  `lib/html/base.html`. The old names `--brand`, `--brand-d`, `--brand-l`, `--tint`,
  `--tint-s`, `--soft`, `--scene-a`, `--scene-b` and `--dash` are removed. `--accent` means
  the suite accent, not a yellow fill.
- **R2 — Roles.** `themes.md` gives one role table. The builder follows it:

  | Element | Rule |
  |---|---|
  | Page ground, stage | `--bg`; the stage carries a dotted grid in `--dot` |
  | Panels, boxes, drawer | `--card` fill, `--line-strong` 1px stroke |
  | Text, secondary text | `--ink`, `--muted` |
  | Edges, arrow heads | `--ink`; a dashed edge uses `--line-strong` |
  | Actor pill | `--ink` fill, `--bg` text |
  | Group | `--line` stroke, no fill; title in `--ink` |
  | Links | `--accent` |
  | Primary button | `--ink` fill, `--bg` text; hover `--accent` fill, `--accent-ink` text |
  | Lit by the tour | `--callout-bg` fill, 2.5px `--accent` stroke, a "Step" tab in `--accent` with `--accent-ink` text |
  | Lit step badge | `--accent` fill, `--accent-ink` text |
  | Selected | 2.5px `--ink` stroke and four `--ink` corner handles; no colour change |
  | Later, to be decided | `--later-bg` fill, dashed `--later` stroke, the word "Later" |
  | Focus | visible `--focus` ring |
  | Series, zone tiles | `--series-1` … `--series-5`, graphics only |

- **R3 — Dark mode.** `references/site-spec.md` requires both themes. The site follows the OS
  theme. A header toggle overrides it with `data-theme` on `<html>`. Storage access sits in
  `try`/`catch`. SVG shapes take colour from CSS classes, never from `var()` in a
  presentation attribute.
- **R4 — Type, mark and stamp.** `site-spec.md` requires the suite `--serif` stack for
  headings, `--sans` for body text and `--mono` for code. It requires one stamp line at the
  page foot: the mark, then "Made with praxis · architecture-explorer `<version>`". The spec
  text carries the mark SVG and its CSS, copied from `lib/html/base.html`. No text is below 12px.
- **R5 — Custom theme.** A custom theme replaces `--accent`, `--accent-ink` and
  `--callout-bg` only, for light and dark. `themes.md` states the contrast checks: the accent
  on `--bg` and on `--card`, and `--accent-ink` on the accent, at 4.5:1 in both themes.
- **R6 — Images and exports.** `references/images.md` states the Neutral image palette from
  the suite: greys between `#F5F5F5` and `#757575`, and one small accent highlight. An image
  must read on the light and the dark stage. Generated SVG icons take colour from CSS
  classes. `references/drawio-export.md` and the PNG download use the light values, because
  an export is a static file. The literal blue and yellow values are removed.
- **R7 — Verification.** `references/verification.md` and `scripts/shoot.mjs` cover both
  themes: a screenshot per level in light and in dark, and a toggle check.
- **R8 — Gate.** A test proves that the site gate passes a site with a dark mode and a theme
  toggle, and still fails a site that loads an external host.
- **R9 — A site is proved.** A site built to the new spec loads in light and dark with no
  external request and no console error. The toggle works. Screenshots go to
  `docs/design/praxis-design-system/adoption/` as `explorer-light.png` and `explorer-dark.png`.
- **R10 — Docs and release.** `docs/skill-patterns.md` §8 "Adoption status" names
  architecture-explorer as adopted. Pinned wiki notes are re-verified and re-pinned. The
  marketplace version and the skill `version:` rise. All repo gates pass.

## Out of scope

- The data contract, the diagram layout rules, the tour and the glossary.
- A rebuild of an explorer site outside this repo.
- A change to `lib/html/base.html`.

## Stop rule

If a text pair cannot reach 4.5:1 with a suite colour, stop and report. Do not invent a colour.
