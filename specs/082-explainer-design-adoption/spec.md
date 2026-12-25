# Spec 082: explainer adopts the praxis design system

Task: TASK-0167. Status: signed off under `docs/design/design-adoption-runbook.md` (operator,
2026-12-25, in chat: "Sign off, run it"). Parent decisions: spec 081, D1, D2 and D6.
Reference file: `docs/design/praxis-design-system/round-2/d-hybrid.html`, Explainer surface,
Ground switch on "Neutral grey".

## Problem

Explainer pages use a blue-accent palette and Georgia headings. The suite palette, type, mark
and stamp line ship in `lib/html/base.html` (spec 081). Explainer does not use them yet.

## Requirements

- **R1 — Brand values.** `explainer/core/brand/neutral.css` keeps every `--ex-*` name. Each
  token takes the value of the suite token in the table below, as a literal, in light and dark.
  The file keeps its three blocks: `:root`, the `prefers-color-scheme` block and
  `:root[data-theme="dark"]`.

  | `--ex-*` token | Suite token |
  |---|---|
  | `bg` | `--bg` |
  | `bg-elevated` | `--card` |
  | `bg-sunken` | `--chip` |
  | `ink`, `diagram-text` | `--ink` |
  | `ink-muted`, `ink-faint`, `diagram-text-muted`, `callout-aside`, `code-comment`, `code-punct` | `--muted` |
  | `border` | `--line` |
  | `border-strong`, `diagram-line` | `--line-strong` |
  | `accent`, `diagram-new`, `callout-note` | `--accent` |
  | `accent-ink` | `--accent-ink` |
  | `accent-soft`, `diagram-new-bg`, `callout-note-bg` | `--callout-bg` |
  | `focus` | `--focus` |
  | `diagram-same`, `status-good`, `code-string` | `--good` |
  | `diagram-same-bg`, `status-good-bg` | `--ok-bg` |
  | `diagram-changed`, `status-caution`, `callout-caution`, `code-function` | `--warn` |
  | `diagram-changed-bg`, `status-caution-bg`, `callout-caution-bg` | `--warn-bg` |
  | `status-bad`, `code-number` | `--bad` |
  | `status-bad-bg` | `--bad-bg` |
  | `callout-key` | `--ink` |
  | `callout-key-bg`, `callout-aside-bg` | `--chip` |
  | `code-keyword` | `--later` |

  `--ex-shadow` keeps its shape and uses black with the same alpha values, not a blue tint.
- **R2 — Values are tested.** A test reads the `praxisflux:tokens` region of
  `lib/html/base.html` and `neutral.css`. The test fails when an `--ex-*` value differs from
  its suite token, in light or dark. The test fails when a text token is below 4.5:1 on
  `--ex-bg`, `--ex-bg-elevated` or `--ex-bg-sunken`, or when a status or callout colour is
  below 4.5:1 on its own tint.
- **R3 — Type.** `explainer/core/shell/shell.css` uses the suite `--serif` stack for headings,
  the suite `--sans` stack for body text and the suite `--mono` stack for code. The stacks
  are literals, as today. No text is below 12px.
  The same rule holds for the pattern and diagram CSS under `explainer/core/patterns/` and
  `explainer/core/diagrams/` (clarified 2026-12-25, after phase 2 found old stacks and a 9px badge there).
- **R4 — Mark and stamp.** Each page shell (`shell.single.html`, `shell.multi.html`) ends
  with one stamp line: the mark, then "Made with praxis · explainer `<version>`". The build
  fills the version from the explainer plugin manifest. `scripts/sync-shared.mjs` stamps the
  `praxisflux:mark-css`, `praxisflux:stamp-css` and `praxisflux:mark` regions into the
  explainer shell files. The shell maps the suite names those regions use to `--ex-*` names
  inside the stamp line only.
- **R5 — A page is proved.** A page built from a repo fixture loads in a browser in light and
  dark with one request and no console error. Screenshots go to
  `docs/design/praxis-design-system/adoption/` as `explainer-light.png` and
  `explainer-dark.png`.
- **R6 — Docs and release.** `docs/skill-patterns.md` §8 "Adoption status" names explainer as
  adopted. Wiki notes that pin changed files are re-verified and re-pinned. The marketplace
  version rises. Each edited skill's `version:` rises. All repo gates pass.

## Out of scope

- A change to page structure, copy, profiles or patterns.
- A change to `lib/html/base.html` or to the content of a stamped region.
- Project brand files. A project brand stays possible and keeps the same token contract.

## Stop rule

If a pair in R2 cannot reach 4.5:1 with a suite colour, stop and report. Do not invent a colour.
