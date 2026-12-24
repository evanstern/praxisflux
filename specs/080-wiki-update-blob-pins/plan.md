# Plan 080

## Constitution check

`.specify/memory/constitution.md` is an unfilled template. This plan is checked against
`AGENTS.md`, `docs/corpus-spec.md`, `docs/releasing.md` and
`docs/wiki/grounding-wiki-plugin.md` instead.

## Files

| File | Change |
|---|---|
| `test/grounding-wiki.freshness.test.mjs` (or a sibling `grounding-wiki.plan-uncommitted.test.mjs`, following the existing fixture helpers) | R1, R2, R3 tests |
| `grounding-wiki/gates/freshness.mjs` | R2, R3: in the blob branch of `planFreshness`, diff the pinned blob against the working-tree content without naming an object that is absent from the store |
| `grounding-wiki/skills/wiki-update/SKILL.md` | R5; skill version |
| `grounding-wiki/skills/wiki-build/SKILL.md` | R5 only if it carries the same command |
| version files | `node scripts/sync-version.mjs` to 1.6.3 |
| `docs/wiki/*` notes that pin a changed file | re-verify against the diff, amend, re-pin |

## Approach

1. Write the failing test (R1). Confirm the failure message contains "bad object".
2. Fix. Candidate mechanisms, in order of preference; pick the first that satisfies R2–R4
   and say which in the task notes:
   - `git diff --numstat <pinned blob> -- <path>` style blob-versus-working-tree diff, if
     git accepts it for this case;
   - `git diff --no-index` between the pinned blob's content (from `git cat-file blob`,
     held in memory or a temp file outside the repository) and the working-tree file,
     noting that `--no-index` exits 1 when the inputs differ;
   - compute numstat and changed lines in Node from the two contents.
   The changed-lines list fed to `classifyNote` must be the same lines as today for a
   committed change.
3. Vendored copies: `lib/` is not touched. If any plugin vendors `grounding-wiki/gates`,
   follow `scripts/sync-lib.mjs`; otherwise nothing to sync.
4. Skill prose (R5): one instruction per sentence, imperative, active voice.

## Risks

- `git diff --no-index` exit codes and path headers differ from the two-blob form.
- A temp file inside the repository would break R3; use the OS temp dir and remove it.
