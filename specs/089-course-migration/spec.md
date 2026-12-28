# Spec 089: migrate courses built before the design system

Task: TASK-0175. Sweep: `docs/design/design-followups-runbook.md`. Operator ruling
(2026-12-28): "Migrate all" — every built course in this repo is migrated.

## Problem

Since 2.4.0 the course loads no external host and takes its colours from the suite tokens.

1. The 22 built courses in this repo (`docs/course/` and 21 under `docs/courses/TASK-*/`)
   still link Google Fonts in `_base.html`. The course gate fails on each.
2. Their `_base.html` files carry per-course accent overrides (`--color-accent*`), which
   spec 084 R4 removed. Their module HTML carries literal colours. Some text reaches only
   3.3 to 4.4:1 on the new ground.
3. `build.sh` stamps a version only when `C2C_REFERENCES` or `CLAUDE_PLUGIN_ROOT` is set. A
   standalone rebuild stamps none and says nothing.
4. No test runs the course gate on the built courses.

## Requirements

- **R1 — migration procedure.** `references/gotchas.md` gains a section "Migrate a course
  built before 2.4.0". Steps: remove the Google Fonts `<link>` lines from `_base.html`;
  remove `--color-accent*` overrides from `_base.html`; replace each literal colour in module
  HTML with a course token; rebuild with `C2C_REFERENCES` set; run the course gate.
  `SKILL.md` points to the section from its update path.
- **R2 — version record.** When `build.sh` refreshes the chrome, it writes the plugin
  version to `.c2c-version` in the course folder. A reachable manifest always wins, refreshed chrome or not. A build with no
  reachable manifest reads `.c2c-version`. A build with neither stops with exit 1 and a message that names
  `C2C_REFERENCES` and `CLAUDE_PLUGIN_ROOT`. `.c2c-version` is a tracked file of the course.
- **R3 — migrate the built courses.** Apply R1 to `docs/course/` and to each
  `docs/courses/TASK-*/`. Rebuild each with `C2C_REFERENCES` pointing at this branch's
  references. Each course passes `node codebase-to-course/gates/cli.mjs course <dir>`.
- **R4 — contrast.** In each migrated course every text pair reaches 4.5:1 in light and in
  dark. Fix a failing pair by replacing the literal colour with a course token. Do not
  invent a colour. If no token reaches 4.5:1, stop and report the pair. When the reference
  `styles.css` causes the failure (text faded with `opacity`), fix `styles.css`: remove the
  opacity and use a course token that reaches 4.5:1. One exemption: a decorative numeral that
  repeats information shown elsewhere may stay faded, and must carry `aria-hidden="true"`.
- **R5 — test.** A new test runs the course gate on `docs/course/` and on each
  `docs/courses/*/`. A second test covers R2: version written on refresh, read on a
  standalone build, exit 1 with both names when neither exists.
- **R6 — content unchanged.** Migration changes colours, fonts, the chrome and the stamp
  line. It changes no course text and no quiz.
- **R7 — release.** The skill's `version:` rises 0.2.0 → 0.2.1. The marketplace version
  rises by one patch. All repo gates pass. Stale wiki notes are re-verified and re-pinned.

## Acceptance criteria (card)

1. The skill documents how to migrate an old course — R1.
2. The built courses pass the gate; every text pair reaches 4.5:1 — R3, R4, R5.
3. A rebuild with no plugin root stamps the version or fails with a named variable — R2.
4. All repo gates pass and the marketplace version rises — R7.

## Out of scope

Courses outside this repo. New course content. Changes to the suite tokens.
