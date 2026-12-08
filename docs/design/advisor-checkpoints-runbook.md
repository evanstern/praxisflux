# Advisor checkpoints (TASK-0151) — sweep runbook (2026-12-07)

**You (the session reading this) are the ORCHESTRATOR** for the task below. Run it
through the full PDLC: spec → link → worktree → delegated implementation → PR → merge →
re-ground. Direction is decided; do not re-litigate it. The direction source is the
TASK-0151 card (Description, Guardrails, ACs). The board is the plan of record. This file
carries only ordering, doctrine, and the log.

**Status:** signed-off · operator sign-off on lanes: 2026-12-07 (Evan, in chat: "Signed off, go")
<!-- Only the OPERATOR flips draft → signed-off (the author never pre-fills it). An
     executing session must refuse a runbook whose status it cannot verify. -->

**Dogfood note:** this sweep is itself the measured run AC5 asks for. The orchestrator runs
on Opus 5.5 (`claude-opus-5-5`) with the host `advisorModel` set to Fable. Each advisor
consult this sweep makes is logged below with its checkpoint name, so the AC5 cost note can
compare this run against the $184.17 Fable-orchestrator baseline in
`docs/design/board-cost-test-runbook.md`.

**Advisor observability, probed 2026-12-07 (consult `sweep-lanes`):** `~/.claude/settings.json`
sets `advisorModel: "fable"`. The session transcript (`~/.claude/projects/<proj>/<session>.jsonl`)
records each consult as a `message.usage.iterations[]` entry with `type: "advisor_message"`
and `model: "claude-fable-5-2"`. That consult cost 127,531 input tokens, **all uncached**,
plus 4,544 output tokens. So `served=` is transcript-verified, and per-consult spend is
measurable. Note: advisor input is not cache-read, so each consult pays the full context at
Fable's uncached input price.

**Bootstrap note:** this sweep edits the sweep skill it runs under. Execute by the
installed doctrine (pdlc 1.2.0, sweep skill 0.27.0). The new advisor text binds future
sweeps once merged.

## Read first (in this order)

1. `backlog task view TASK-0151 --plain` — problem, guardrails, 6 ACs.
2. `pdlc/scripts/tiers.mjs` (`validateConfig`, `generate`, the `--check` report) and
   `.claude/model-tiers.json`.
3. The four skills: `pdlc/skills/{sweep,refactor-triage,design-rounds,pr-review-sweep}/SKILL.md`.
4. `pdlc/templates/AGENTS.md` (planted `## Model tiers` section) and
   `pdlc/skills/bootstrap/SKILL.md`.
5. `docs/design/board-cost-test-runbook.md` (cost-analysis section, ~line 250–320) — the
   baseline.
6. `docs/releasing.md`; `docs/wiki/CAPSULES.md`, then notes just-in-time:
   `pdlc-sweep`, `pdlc-refactor-triage`, `pdlc-design-rounds`, `pdlc-pr-review-sweep`,
   `pdlc-grounding-block`, `pdlc-plugin`, `test-suite-catalog-plugins-gates-pdlc`,
   `pdlc-sweep-handoffs`, `overview`. This list is a starting set. The freshness gate is
   authoritative for which notes need re-grounding.

## State when this runbook was written (2026-12-07, main @ 65335c1, v1.2.0)

- **Done already:** TASK-0150 (tiers re-pinned to bare direct-subscription IDs, PR #163).
- **In flight in other sessions:** none — the board shows no In Progress tasks.
- **Paused — untouched:** none.
- **Pre-existing board defect (not this sweep's):** `backlog` warns of a duplicate TASK-108
  ID group (one archived file, one live). It blocks only TASK-108 ID commands. Leave it.
- **Queued:** TASK-0151.

## Execution lanes

**Lane 1 — start immediately:**
- **TASK-0151 (sonnet · model `claude-sonnet-5-5`, no fallback declared in
  `.claude/model-tiers.json`).** The orchestrator settles every judgment call in
  spec.md/plan.md before dispatch: checkpoint names and wording per skill, the guardrail
  prose, the `Advisor:` line grammar, the config key shape, and how `--check` detects the
  host `advisorModel`. Implementation then works to a written spec, which is the
  `defaultTier` scope. No escalation is planned.
  - Phases expected (final shape comes from tasks.md): (1) `tiers.mjs` accepts and
    reports a top-level `advisor` key, plus tests; (2) skill doctrine in the four
    SKILL.md files plus the AGENTS.md template; (3) versions, re-plant this repo's
    AGENTS.md, docs/wiki re-ground. Footprint for phase 2 also covers
    `pdlc/skills/bootstrap/SKILL.md` (its `## Model tiers` section, line ~205) and the
    sweep `templates/runbook.md` / `templates/lane-handoff.md` where they name dispatch
    lines.
  - **AC5 is orchestrator-owned, not a dispatched phase.** The cost note is a section of
    THIS runbook, written at sweep-close from the transcript (precedent: `72036e8`, the
    board-cost-test sweep-close analysis). tasks.md carries one AC5 box; it is ticked
    after merge, before `spec-bridge:sync`, in the sweep-close commit.
  - One fresh `sonnet-implementer` per phase. Verify the served model from the first
    dispatch's transcript before the second.

Tiers come from `.claude/model-tiers.json`; `tiers.mjs --root . --check` exited 0 at
authoring time.

## Per-PR gates this project enforces

- **Merge-drift gate: absent.** The raw git commands stand.
- `node --test` passes (the pre-commit hook runs it).
- The pre-push hook runs `scripts/check-docs.mjs` plus the wiki freshness gate.
- `node pdlc/scripts/tiers.mjs --root . --check` exits 0 on the branch, and does NOT
  generate an `advisor-implementer` when the `advisor` key is set.
- The `--check` advisor warning is **report-only: it never changes the exit code.** CI has
  no `~/.claude/settings.json`, so a nonzero exit would break CI the moment a host sets the
  key. A test proves exit 0 with the key set and no host `advisorModel`.
- Released surface is touched (`pdlc/scripts/`, four-plus `pdlc/skills/*/SKILL.md`,
  `pdlc/templates/`). The PR bumps the marketplace version (minor: new config key and
  doctrine) and each edited skill's `version:` per `docs/releasing.md`. CI enforces it.
- The planted AGENTS.md block changes, so re-plant this repo's `AGENTS.md` from the
  template in the same PR (`pdlc:bootstrap` update mode); check-docs must stay green.
- Re-ground: run `/grounding-wiki:wiki-update` before the PR for every note whose sources
  this branch touches.

## Per-task artifacts required before PR

- [ ] `specs/077-advisor-checkpoints/` carries a real `spec.md`, `plan.md` and `tasks.md`,
      committed on the task branch. At claim, check 077 against `origin/main` AND
      remote branches (`git ls-remote --heads origin`); `specs/` already holds two
      `074-*` dirs, so local `ls` is not proof. Renumber on conflict.
- [ ] The card carries its Spec marker from the claim commit, and phase ACs are seeded
      from tasks.md before dispatch.
- [ ] The board task carries one `Dispatch: tier=sonnet pinned=claude-sonnet-5-5
      served=<id>` line per dispatch.
- [ ] The board task carries one `Advisor: phase=<phase> served=<model-id>
      outcome=<adopted|diverged>` line per consult this sweep made (AC3 dogfood). This
      includes consults outside the card's named checkpoints (the harness prompts some);
      name those `phase=unscheduled-<why>`. Record the `sweep-lanes` consult after the
      claim commit, on the task branch — never at root.
- **Escape lines (operator-signed only):** none.

## Concurrency & conflict doctrine

- **Hotspots:** `pdlc/skills/sweep/SKILL.md`, `pdlc/templates/AGENTS.md`, `AGENTS.md`,
  `.claude-plugin/marketplace.json` and plugin version files (every release PR bumps them).
- Pins: `migrate-pins.mjs --check` exits 0 — the branch rebases on `origin/main`, and the
  PR squash-merges.
- After every history move, re-run tests, check-docs, and the freshness probe
  unconditionally.
- Claim first: the branch's first commit flips the card In Progress, adds the spec stub,
  and links it (`spec-bridge:link`). Push immediately; never force-push a claim.
- Verify the merge (`gh api … --jq .merged`) before removing the worktree or branch.

## Operator checkpoints

- **Lane sign-off** (this file, now).
- **Parked, out of scope:** whether Sonnet plus advisor can replace some opus escalations.
  It needs a bake-off (TASK-0146 precedent). This sweep changes no default.
- **AC5 gate:** if the cost note shows Opus+advisor is NOT cheaper than the Fable baseline,
  report that plainly; it does not block merge, but it blocks any later default change.
- Tier escalation of any phase to opus, and any lane amendment.

## AC5 cost-note method (fixed now, so the comparison is honest)

The baseline is a ten-task Fable orchestrator: 342 requests, ~361k average context,
$184.17. This sweep is one task, so totals do not compare. The note reports:

- **Per request:** orchestrator requests, average context, $/request — Opus 5.5 vs the
  baseline's Fable rows.
- **Advisor spend separately:** each `advisor_message` iteration's input/output tokens at
  Fable price, summed and per consult, plus the number of consults (named vs unscheduled).
- **Counterfactual:** the same request count and contexts priced at Fable's rates, minus
  (Opus spend + advisor spend). That is the lever's saving or loss.
- Implementer spend is reported but excluded from the comparison — the baseline's
  orchestrator row excludes it too.
- State the caveats plainly: n=1, one task, unscheduled consults included.

## Done means

TASK-0151 Done on the board via spec-bridge sync after its merged PR; `specs/077-*/` holds
spec.md, plan.md and tasks.md; the card still carries its Spec marker; `node --test`,
check-docs, tiers `--check` and wiki freshness green on main; the release `v<new>` exists;
no stale worktree; this log complete and status flipped to done.

## Execution log

| date | task | PR | merge | tokens/cost (best-effort) | notes |
|------|------|----|-------|---------------------------|-------|
| 2026-12-07 | TASK-0151 | — | — | — | runbook drafted; consult `sweep-lanes` served=claude-fable-5-2 (127,531 in uncached / 4,544 out), outcome=adopted — six runbook fixes applied |
| 2026-12-07 | TASK-0151 | — | — | — | in flight: claimed 31b2d80, spec 077 c5aa8e6; phases: 1 dispatched (sonnet-implementer) |
