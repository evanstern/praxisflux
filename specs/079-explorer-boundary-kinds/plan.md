# Plan 079

## Constitution check

`.specify/memory/constitution.md` is an unfilled template. This plan is checked against
`AGENTS.md`, `docs/releasing.md` and `docs/wiki/architecture-explorer-plugin.md` instead.

## Files

| File | Change |
|---|---|
| `architecture-explorer/skills/architecture-explorer/references/architect-guide.md` | Step 4 "Boundaries": R1, R2. Add the judgment-call line to the summary section if the guide lists what `model-summary.md` holds. |
| `architecture-explorer/skills/architecture-explorer/references/data-contract.md` | R3 at the `boundaries` example and its notes; R4 at the `kind: "acct"` line. |
| `architecture-explorer/skills/architecture-explorer/references/diagram-layout.md` | R4: the System-level lines that say "account boundary". |
| `architecture-explorer/skills/architecture-explorer/SKILL.md` | `version: 0.1.1`. Checkpoint A sentence may name "boundaries" among what the summary shows. |
| every `plugin.json`, marketplace catalog, AGENTS.md stamp | `node scripts/sync-version.mjs` to 1.6.2, per `docs/releasing.md`. |
| `docs/wiki/architecture-explorer-plugin.md` and any other note that pins a changed file | Re-verify the prose against the diff, then re-pin. Regenerate `CAPSULES.md` if a `description:` changed. |

## Approach

Prose edits only. Follow the user's procedural-prose rule for instructions: one instruction
per sentence, imperative, active voice. Keep the example system generic (the plugin's
de-brand test forbids certain terms; run it).

## Risks

- The de-brand test scans shipped files. Do not introduce an organization name.
- Version files are a merge hotspot; this lane is serial, so no conflict is expected.
