# Spec 081: the praxis design system — foundation

Task: TASK-0165. Status: signed off (operator, 2026-12-24, in chat: "Sign off D1–D6" — D1–D6 as recommended).
Decision record: `docs/decisions/task-0165-praxis-design-system.md` (operator, 2026-12-24:
"Yes, neutral grey"). Reference file: `docs/design/praxis-design-system/round-2/d-hybrid.html`
with the Ground switch on "Neutral grey". The reference file is the visual source of truth.

## Problem

Four plugins build pages: explainer, architecture-explorer, codebase-to-course and research
`vault-artifact`. The educate deck template is a fifth consumer. Each has its own palette,
its own token names and its own type. No praxis identity exists. The operator chose one
direction for the whole suite. Nothing in the repo carries that direction yet.

## Decisions (signed off)

The operator accepted every recommendation below.

- **D1 — Palette policy.** `docs/skill-patterns.md` §8 says palette values stay per-plugin.
  *Recommended:* one suite palette, defined once in `lib/html/base.html`. Every page-building
  plugin uses it as its default. A project brand (explainer) and a custom theme (explorer)
  stay possible.
- **D2 — Token names.** *Recommended:* keep the §8 bare names as the canonical schema
  (`--bg`, `--card`, `--ink`, …). Add a bare name only for a role that has none today.
  Do not rename `--ex-*` (explainer) or `--color-*` (course). Each of those plugins maps its
  own names to the suite values. The `--px-` prefix in the reference file does not ship.
- **D3 — codebase-to-course.** *Recommended:* the course drops Google Fonts and uses the
  suite stacks and the neutral grey ground. Its "warm palette, no cold whites or blues" rule
  is rewritten to the suite rule. Its gate then allows no external host.
- **D4 — architecture-explorer.** *Recommended:* the Neutral theme becomes the suite
  palette. The site gains a dark mode. The yellow `--accent` button fill is replaced.
- **D5 — Delivery.** *Recommended:* TASK-0165 ships the foundation only (this spec). Three
  follow-up tasks adopt it, one per plugin: explainer, architecture-explorer,
  codebase-to-course. Research `vault-artifact` and the educate deck copy `base.html`, so
  they adopt it inside TASK-0165.
- **D6 — The mark.** *Recommended:* the foundation ships the five-segment ring from the
  reference file as inline SVG. Per-plugin emblems wait for the logo spike (TASK-0166).

`--bad` stays as shown in the reference file. A status chip always carries a text label,
so the hue is never the only signal.

## Requirements

- **R1 — Suite tokens.** The `praxisflux:tokens` region of `lib/html/base.html` holds the
  Neutral grey palette for light and dark. The values come from the reference file. The
  region keeps the existing dark-mode contract: OS first, `data-theme` wins both ways.
- **R2 — Token schema.** The region defines every role in the table below. Existing names
  keep their meaning.

  | Token | Role | Reference token |
  |---|---|---|
  | `--bg` | page ground | `--px-bg` |
  | `--card` | raised surface | `--px-surface` |
  | `--chip` | sunk surface | `--px-sunk` |
  | `--ink` | text | `--px-ink` |
  | `--muted` | secondary text | `--px-ink-muted` |
  | `--line` | 1px line | `--px-line` |
  | `--line-strong` (new) | emphasised line | `--px-line-strong` |
  | `--dot` (new) | dotted grid behind a diagram | `--px-dot` |
  | `--accent` | links, "the tour is here" | `--px-accent` |
  | `--accent-ink` (new) | text on an accent fill | `--px-accent-ink` |
  | `--callout-bg` | accent tint | `--px-accent-bg` |
  | `--focus` (new) | focus ring | `--px-focus` |
  | `--good` (new), `--ok-bg` | good status | `--px-good`, `--px-good-bg` |
  | `--warn`, `--warn-bg` | caution status | `--px-caution`, `--px-caution-bg` |
  | `--bad`, `--bad-bg` (new) | bad status | `--px-bad`, `--px-bad-bg` |
  | `--later`, `--later-bg` (new) | "later / to be decided" | `--px-later`, `--px-later-bg` |
  | `--accent2` | second accent; a text colour in the deck template, so it takes the `--good` value | `--px-good` |
  | `--series-1` … `--series-5` (new) | diagram and chart series | `--px-series-1` … `-5` |
  | `--serif` (new) | display and headings | `--px-font-display` |
  | `--sans` | body | `--px-font-ui` |
  | `--mono` | code and receipts | `--px-font-mono` |

- **R3 — Base styles.** `lib/html/base.html` uses `--serif` for `h1`–`h3`, shows a visible
  `--focus` ring on every focusable control, sets no text below 12px, and turns off motion
  under `prefers-reduced-motion: reduce`. It carries no literal colour outside the tokens
  region.
- **R4 — Mark and stamp.** `lib/html/base.html` carries four marked regions:
  `praxisflux:mark-css` and `praxisflux:mark` (the five-segment ring as inline SVG, coloured
  by CSS classes, not by `var()` in presentation attributes), and `praxisflux:stamp-css` and
  `praxisflux:stamp` (one footer line: the ring, then "Made with praxis · `<plugin>`
  `<version>`"). The `praxisflux:mark` markup sits inside the `praxisflux:stamp` markup.
  `scripts/sync-shared.mjs` stamps all four into the educate deck template.
- **R5 — Usage rules.** A toolkit module `lib/toolkit/praxis-design.md` states the rules a
  page author needs: one accent; accent marks links and the lit tour step; selection uses
  ink with corner handles; status always carries a text label; the ring shows a stage by
  one thick ink segment; a diagram stage sits on the dotted grid. It names the reference file.
- **R6 — Contrast is tested.** A test reads the tokens region and fails when a text pair is
  below 4.5:1 in light or dark. The pairs: `--ink`, `--muted`, `--accent`, `--good`, `--warn`,
  `--bad` and `--later` on `--bg` and on `--card`; each status colour on its own tint;
  `--accent-ink` on `--accent`. A series colour is for graphics only: bars, lines and fills.
  It is never a text colour. The test holds each `--series-*` to 3:1 on `--bg` and on `--card`
  (operator, 2026-12-24: "Graphics only, 3:1"). `--accent2` is a text colour in some pages.
  Where it is, it takes the `--good` value instead of `--series-3`.
- **R7 — Consumers that copy `base.html`.** The educate deck template and research
  `vault-artifact` pages render with the suite palette. Their gates and tests pass. A page
  built from each is loaded in a browser in light and dark, with one request and no console
  error.
- **R8 — Policy text.** `docs/skill-patterns.md` §8 states the D1 and D2 policy. `README.md`
  and `AGENTS.md` change only where they describe the old policy.
- **R9 — Release.** The marketplace version rises 2.0.0 → 2.1.0. Each edited skill's
  `version:` rises. Wiki notes that pin changed files are re-verified and re-pinned. All
  repo gates pass.

## Out of scope

- explainer, architecture-explorer and codebase-to-course adoption (follow-up tasks, D5).
- Per-plugin emblems and any generated image (TASK-0166).
- A ground switch. Cool slate was declined.
- Any change to page structure or copy in a plugin.

## Acceptance

R1–R6, R8 and R9 are checkable by reading files and running `node --test`. R7 needs the two
browser loads, with screenshots kept under `docs/design/praxis-design-system/adoption/`.
