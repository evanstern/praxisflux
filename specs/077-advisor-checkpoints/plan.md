# Plan 077

Checked against `.specify/memory/constitution.md` and `docs/principles.md`. `tiers.mjs`
stays zero-dependency. Its errors still fail closed (exit 2). The new warning is
deliberately report-only: it describes host state that CI cannot see (spec R4).
Artifact-grounded action: every consult leaves the R3 line.

## Design

- **`pdlc/scripts/tiers.mjs`.**
  - `export const ADVISOR_CHECKPOINTS = ["sweep-lanes", "sweep-conflict", "implementer-stuck", "triage-pre-triage", "design-pre-spec", "review-pre-card"]`.
  - `validateConfig`: when `config.advisor !== undefined`, validate the shape per R4. It
    does not touch `tiers`.
  - `export function hostAdvisorModel(root, { homeDir } = {})` reads the three settings
    paths in order and returns the first string `advisorModel` or `null`.
  - `export function advisorReport(root, config, { homeDir } = {})` returns `null` or
    `{ model, consultAt, hostAdvisorModel, warnings }`.
  - `generate` accepts `homeDir` and adds `advisor: advisorReport(...)` to its return.
    The tier loop is unchanged, so no advisor agent def is possible.
  - CLI: print each warning to stderr as `tiers: warning: …`. Exit codes unchanged.
  - Top-of-file comment gains one paragraph on the advisor key: why it is top-level and
    never a tier.
- **Tests (`test/pdlc.test.mjs`, next to the existing tiers tests).** Valid key accepted.
  Bad shapes rejected with named errors (non-object, missing model, empty consultAt,
  non-string entry). No `advisor-implementer.md` generated. `--check` with the key set
  and an empty temp home exits 0, warns, and `report.advisor.hostAdvisorModel === null`.
  Host settings detected from each of the three paths, with precedence. Unknown
  `consultAt` entry warns. Key absent → `report.advisor === null`.
- **Doctrine.**
  - `pdlc/templates/AGENTS.md` `## Model tiers`: new `**The advisor — consult, never
    delegate.**` paragraph block carrying R2 and the R3 line grammar, and pointing at
    the config key.
  - `pdlc/skills/sweep/SKILL.md`: inline paragraph at Phase 1 end (`sweep-lanes`) and at
    Execute step 7 (`sweep-conflict`); an `### Advisor checkpoints` subsection beside
    `### Operator checkpoints` listing both IDs, the no-op conditions, the guardrails by
    reference, and the line. The dispatch turn-hygiene block mentions `implementer-stuck`.
  - `pdlc/skills/sweep/templates/runbook.md`: the per-task artifacts list gains the
    `Advisor:` line item.
  - `pdlc/skills/{refactor-triage,design-rounds,pr-review-sweep}/SKILL.md`: one inline
    paragraph at the named step, same shape.
  - `pdlc/templates/implementer-agent.md`: the `implementer-stuck` rule: after two failed
    attempts at the same gate, consult if the tool is present, log the line in the final
    report for the orchestrator to record, and never widen scope on advice alone.
  - `pdlc/skills/bootstrap/SKILL.md` `## Model tiers`: one numbered item on the opt-in
    `advisor` key.
- **Repo.** Add `advisor` to `.claude/model-tiers.json`. Regenerate agents
  (`node pdlc/scripts/tiers.mjs --root .`). Re-plant `AGENTS.md` from the template.
  Versions per R6.
- **Grounding.** The orchestrator runs `/grounding-wiki:wiki-update` for notes whose
  sources changed.
- **AC5.** Orchestrator-owned cost note in the runbook at sweep-close.
