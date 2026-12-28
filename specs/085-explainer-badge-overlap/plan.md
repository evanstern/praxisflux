# Plan 085

`.specify/memory/constitution.md` is an unfilled template. This plan is checked against
`docs/principles.md`, `docs/skill-patterns.md` and `lib/toolkit/praxis-design.md`.

## Files

- `explainer/core/patterns/info/info.js` — extract the placement function; call it from
  `addDiagramBadges`. The file ships to the browser as a plain script: expose the function
  in the way the file already exposes testable helpers; add no build step.
- `explainer/core/diagrams/sequence/render.mjs` — right margin.
- `test/explainer/info.test.mjs` or a new `test/explainer/badge-placement.test.mjs`.
- `explainer/skills/explainer/SKILL.md` — `version:`.
- Version files through `node scripts/sync-version.mjs <version>`.
- `docs/wiki/` — re-pin with `node grounding-wiki/scripts/repin.mjs <note>`, one note per call.

## Method

1. Build the proof page first: a fixture with a sequence diagram whose labels are long.
   Record the overlap with a Playwright script kept outside the repo.
2. Write the failing test, then the function, then wire it in.
3. Re-run the proof in both modes and both widths. Check the other diagram kinds (ladder,
   swimlanes, timeline, bar) with the same overlap measure; fix only what overlaps.

## Dispatch

One sonnet implementer for all three phases. The grouping is deliberate: the task is small
and the phases share one context.

## Risks

- Generated or stamped copies of `info.js` may exist. Run `node scripts/sync-shared.mjs
  --check` and the explainer tests after the edit.
- The suite's test DOM has no `getBBox`. The pure function is the reason R1 exists.
