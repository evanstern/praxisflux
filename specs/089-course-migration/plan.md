# Plan 089

`.specify/memory/constitution.md` is an unfilled template. This plan is checked against
`docs/principles.md`, `docs/skill-patterns.md` §8 and `lib/toolkit/praxis-design.md`.

## Files

- `codebase-to-course/skills/codebase-to-course/references/build.sh` — R2.
- `codebase-to-course/skills/codebase-to-course/references/gotchas.md`, `SKILL.md` — R1.
- `docs/course/`, `docs/courses/TASK-*/` — R3, R4. Each holds its own `build.sh`; replace it
  with the new reference `build.sh` as the first migration step, because `build.sh` never
  refreshes itself.
- `test/codebase-to-course.built-courses.test.mjs` (new),
  `test/codebase-to-course.build-version.test.mjs` (new) — R5.
- Version files through `node scripts/sync-version.mjs <version>`. Wiki re-pins with
  `node grounding-wiki/scripts/repin.mjs <note>`, one note per call.

## Method

- Do the migration with a throwaway script kept outside the repo, so the 19 courses get the
  same treatment. Commit only the results.
- Measure contrast with Playwright at
  `/Users/evanstern/praxisflux-explorer/work/pw/node_modules/@playwright/test`, required by
  absolute path. Walk every visible text node; compare its colour with the nearest opaque
  background; do this in light and in dark. Open quizzes and translation blocks before measuring.
- Check R6 with a text diff: strip tags from `index.html` before and after; the only
  difference allowed is the stamp line.

## Dispatch

Three sonnet implementers: phase 1; phases 2 and 3 together (the migration and its contrast
pass share one script and one context); phase 4.

## Risks

- A stamped version makes every built course change on each rebuild. That is correct: the
  stamp records the chrome version at build time. Courses are not rebuilt on later releases.
- `docs/wiki/` notes pin course files. Expect several stale notes.
- A module may use a literal colour for a deliberate reason (a code sample that shows a
  colour value). Leave text content alone; change only style values.
