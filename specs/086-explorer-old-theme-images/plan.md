# Plan 086

`.specify/memory/constitution.md` is an unfilled template. This plan is checked against
`docs/principles.md`, `docs/skill-patterns.md` and `lib/toolkit/praxis-design.md`.

## Files

All under `architecture-explorer/skills/architecture-explorer/`:

- `references/images.md` — R1, R2, R4.
- `SKILL.md` — R3 and `version:`.
- `references/verification.md` — R5.
- `references/themes.md` — read only; it holds the `--bg` values.

Also: `test/architecture-explorer-site-gate.test.mjs` or a sibling test, only if an existing
test asserts reference text that this change touches. Version files through
`node scripts/sync-version.mjs <version>`. Wiki re-pins with
`node grounding-wiki/scripts/repin.mjs <note>`, one note per call.

## Writing rules

The reference files are procedures. Write one instruction per sentence, imperative, active
voice, about 20 words at most. Use one name per concept: "old-theme image set".

## Dispatch

One sonnet implementer for both phases. The grouping is deliberate: four small text edits.

## Risks

- `SKILL.md` has a description budget and a version line that tests read. Run `node --test`.
- No rendered page changes, so the design gates of the runbook do not apply.
