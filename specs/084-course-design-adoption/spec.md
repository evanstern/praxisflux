# Spec 084: codebase-to-course adopts the praxis design system

Task: TASK-0169. Status: signed off under `docs/design/design-adoption-runbook.md` (operator,
2026-12-25, in chat: "Sign off, run it"). Parent decisions: spec 081, D1, D2, D3 and D6.
Reference file: `docs/design/praxis-design-system/round-2/d-hybrid.html`, Course surface,
Ground switch on "Neutral grey".

## Problem

The course loads three Google Fonts families and uses a warm palette with a per-course
accent. Its gate allows Google Fonts as the one external host. Decision D3 removes all of that.

## Requirements

- **R1 — No external host.** `references/_base.html` loads no external host. The Google
  Fonts links are removed. `gates/course.mjs` has no Google Fonts allowance. A test proves
  that the gate fails a course page that loads Google Fonts.
- **R2 — Token values.** `references/styles.css` keeps every `--color-*` and `--font-*` name.
  Each takes the suite value below, in light and in dark.

  | Course token | Suite token |
  |---|---|
  | `--color-bg`, `--nav-bg` (at 0.92 alpha) | `--bg` |
  | `--color-bg-warm`, `--color-surface-warm` | `--chip` |
  | `--color-surface` | `--card` |
  | `--color-text` | `--ink` |
  | `--color-text-secondary`, `--color-text-muted`, `--color-info` | `--muted` |
  | `--color-border`, `--color-border-light` | `--line` |
  | `--color-accent` | `--accent` |
  | `--color-accent-light` | `--callout-bg` |
  | `--color-accent-hover` | `color-mix` of the accent, 85%, with `--color-text` |
  | `--color-accent-muted` | `color-mix` of the accent, 60%, with `--color-bg` |
  | `--color-success`, `--color-success-light` | `--good`, `--ok-bg` |
  | `--color-error`, `--color-error-light` | `--bad`, `--bad-bg` |
  | `--color-info-light` | `--chip` |
  | `--color-actor-1` … `-5` | `--series-1` … `--series-5` |
  | `--font-display`, `--font-body`, `--font-mono` | `--serif`, `--sans`, `--mono` stacks |

  Shadows use black with the same alpha values. An actor colour is for graphics only: where
  it colours text today, the text takes `--color-text` and the colour moves to a dot or a border.
- **R3 — Code block.** The code block stays dark in both themes: ground `#151515`, text
  `#E8E8E8` (the suite dark `--chip` and `--ink`). Syntax colours come from the suite dark
  set. Each reaches 4.5:1 on `#151515`.
- **R4 — One accent.** The per-course accent is removed. `_base.html` drops the `ACCENT_*`
  block and its palette list. `build.sh`, `validate.mjs` and `SKILL.md` drop the accent step.
- **R5 — Dark mode.** The dark block in `styles.css` takes the suite dark values. The
  existing behaviour stays: OS first, the nav toggle wins, the choice persists.
- **R6 — Contrast is tested.** A test reads `styles.css` and the suite region. It fails when
  a mapped value differs from its suite token. It fails when `--color-text`,
  `--color-text-secondary`, `--color-accent`, `--color-success` or `--color-error` is below
  4.5:1 on `--color-bg`, `--color-bg-warm` or `--color-surface`, in light or dark.
- **R7 — Mark and stamp.** `references/_footer.html` ends the page with one stamp line: the
  mark, then "Made with praxis · codebase-to-course `<version>`". `scripts/sync-shared.mjs`
  stamps the `praxisflux:mark-css` and `praxisflux:stamp-css` regions into `styles.css` and
  the `praxisflux:mark` region into `_footer.html`. `styles.css` maps the suite names those
  regions use to course names inside the stamp line only.
- **R8 — Rules text.** `SKILL.md` and `references/design-system.md` state the suite rule in
  place of the warm-palette rule, the display-font rule and the Google Fonts text. They name
  `lib/toolkit/praxis-design.md`. Module HTML still takes every colour from a token.
- **R9 — A course is proved.** A course built from the new references loads in light and dark
  with no external request and no console error. Screenshots go to
  `docs/design/praxis-design-system/adoption/` as `course-light.png` and `course-dark.png`.
- **R10 — Docs and release.** `docs/skill-patterns.md` §8 removes the Google Fonts exception
  and names codebase-to-course as adopted. `README.md`, the plugin `README.md` and the wiki
  notes change where they state the exception. Pinned wiki notes are re-verified and
  re-pinned. The marketplace version and the skill `version:` rise. All repo gates pass.

## Out of scope

- Course structure, module content and interactive elements.
- The built courses in `docs/course/` and `docs/courses/`. They stay as built (runbook ruling).
- A change to `lib/html/base.html`.

## Stop rule

If a text pair cannot reach 4.5:1 with a suite colour, stop and report. Do not invent a colour.
