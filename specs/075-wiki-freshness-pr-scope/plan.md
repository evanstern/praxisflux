# Plan 075

Checked against `.specify/memory/constitution.md` and `docs/principles.md`. The change obeys three rules:
- Gates stay read-only, with no writes except the runner's CI files when GitHub env vars name them.
- The gates stay zero-dependency.
- Every unknown fails closed.

## Design
- **`grounding-wiki/gates/repin-window.mjs`**:
  - Add `--no-merges` to the `noteWindow` git log. This is safe for stop-docs: a merge commit made locally
    by merging origin/main in is base content, so treating it as not-inside is correct.
  - Add `resolveBase({ base, env })`. It returns `base ?? (env.GITHUB_BASE_REF ? origin/<ref> : DEFAULT_BASE)`.
- **`grounding-wiki/gates/freshness.mjs`**:
  - `validateFreshness(repoRoot, corpusDir, { scope = "full", base, fanoutMax = 2 } = {})`. Keep the
    existing positional signature working, because stop-docs and other callers use it.
  - Under `scope: "pr"`, for each STALE note call `noteWindow`. When the note is inside, the STALE line stays
    in `fails`. When it is outside, move it to `warns` as `<rel>: STALE (inherited from <base>, not this
    PR) — ...`.
  - When `baseExists` is false, keep every STALE note in fails and push one fail naming the base.
  - Return `stale: [rel...]`, the stale notes whether failed or downgraded, for report output.
  - Fan-out: build a map of source to notes from the notes that are not exempt. Warn for each source with
    count > fanoutMax.
- **`scripts/run-gates.mjs`**:
  - Parse `--scope`, `--mode`, `--base` and `--fanout-max`. An invalid scope or mode, or a non-integer
    fanout-max, is a usage error (exit 2).
  - Pass the options through the `GATES` opts.
  - Under `mode=report`, exit 0. When the env vars are set, append the summary and outputs. Collect
    `stale-notes` from the wiki-freshness result's `stale`.
- **`action.yml`**:
  - Add the four inputs with defaults `full`, `enforce`, `""` and `2`.
  - Give the step `id: run` and declare the outputs `stale-notes` and `failed` as `steps.run.outputs.*`.
  - Pass `--base` only when it is non-empty.
- **Docs:**
  - `docs/consuming-gates.md`: the inputs table, the outputs, and the D29 two-job example.
  - `pdlc/skills/sweep/SKILL.md` step 9: add the wave re-ground sentence. Bump the skill version
    0.25.0 → 0.26.0.
- **Version:** run `node scripts/sync-version.mjs 1.1.0`, which also stamps the action.yml npx pin.
- **Wiki:** run `/grounding-wiki:wiki-update` before the PR for the notes whose sources this diff touches.
  The orchestrator does this, not the implementer.

## Risks
- The `--no-merges` change also alters stop-docs behavior. That is accepted and tested.
- Under `scope: pr`, a pin-only PR on top of a stale main still sees outside warnings. That is the intended
  notice.
