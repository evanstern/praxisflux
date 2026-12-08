# Advisor checkpoints (TASK-0151) — sweep runbook (2026-12-07)

**You (the session reading this) are the ORCHESTRATOR** for the task below. Run it
through the full PDLC: spec → link → worktree → delegated implementation → PR → merge →
re-ground. Direction is decided; do not re-litigate it. The direction source is the
TASK-0151 card (Description, Guardrails, ACs). The board is the plan of record. This file
carries only ordering, doctrine, and the log.

**Status:** done · operator sign-off on lanes: 2026-12-07 (Evan, in chat: "Signed off, go")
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

## AC5 cost note (2026-12-07, sweep close, measurement cutoff at the PR 164 merge)

Method as fixed above. Every transcript parsed from its JSONL, usage deduped by message id,
priced at current list rates per MTok (input / output / cache read): Opus 5.5 $4 / $20 /
$0.20; Sonnet 5.5 $2 / $10 / $0.10; Fable 5.2 $8 / $40 / $0.20. Cache writes at 1.25×
input, the baseline's method (this session wrote to the 1-hour cache; if that bills at a
higher multiplier, every row below rises by the same factor and the comparison holds).

| bucket | model | reqs | avg context | cache-read | output | cost |
|---|---|---|---|---|---|---|
| Orchestrator | claude-opus-5-5 | 64 | 165k | 10.38M | 43k | **$3.95** |
| Advisor consults (1, `sweep-lanes`) | claude-fable-5-2 | 1 | 128k uncached | 0 | 4.5k | **$1.20** |
| Phase 1 implementer | claude-sonnet-5-5 | 6 | 92k | 0.45M | 6k | $0.36 |
| Phase 2 implementer | claude-sonnet-5-5 | 20 | 82k | 1.56M | 10k | $0.50 |
| Phase 3 implementer (wiki) | claude-sonnet-5-5 | 23 | 96k | 2.14M | 14k | $0.58 |
| **Total** | | **114** | | | | **$6.59** |

**Per request (orchestrator + advisor vs the baseline's orchestrator row):** $0.080/request at
165k average context, against $0.539/request at ~347k on the 2026-07-31 Fable 5 baseline.
Most of that gap is not the lever: it comes from list prices (the baseline's cache reads cost
$1.00/MTok; both current models cost $0.20) and from half the average context.

**The lever itself — counterfactual on this run's own profile:** the same 64 requests priced
at Fable 5.2 come to **$5.83**. Opus 5.5 + one consult came to **$5.15**: a saving of $0.68
(12%). The advisor consult is the swing term. Its input is **not cache-read**, so each consult
costs about context × $8/MTok (here 128k → $1.02 input + $0.18 output). **Break-even is about
1.6 consults at this context**; at two or more consults per sweep, an Opus orchestrator plus
advisor costs more than a Fable 5.2 orchestrator. Consults late in a long session cost more
than early ones, because context grows monotonically.

**Consult census:** 1 named (`sweep-lanes`, adopted), 0 unscheduled, 0 `implementer-stuck`.
Implementers carried the advisor tool (transcript `advisorModel=claude-fable-5-2` on every
Sonnet request) and never consulted. Implementer spend ($1.44) is reported here but excluded
from the comparison, as in the baseline.

**Verdict: no default changes.** Under Fable 5.2 pricing, the Opus-plus-advisor lever is thin
— it pays only with at most one consult, front-loaded while context is small. The large
saving the card anticipated was a Fable 5 artifact: cache reads at 5× Opus. The doctrine as
shipped (few, named, front-loaded consults) is the only regime where the lever pays. A larger
change (Sonnet plus advisor replacing opus escalations) still needs its own bake-off.

**Caveats:** n=1, one task (the baseline was ten); doctrine-and-prose work; figures are
API-list-equivalent from transcripts, not subscription marginal cost; the orchestrator
figure stops at the merge and excludes this note's own requests.

## Done means

TASK-0151 Done on the board via spec-bridge sync after its merged PR; `specs/077-*/` holds
spec.md, plan.md and tasks.md; the card still carries its Spec marker; `node --test`,
check-docs, tiers `--check` and wiki freshness green on main; the release `v<new>` exists;
no stale worktree; this log complete and status flipped to done.

## Execution log

| date | task | PR | merge | tokens/cost (best-effort) | notes |
|------|------|----|-------|---------------------------|-------|
| 2026-12-07 | TASK-0151 | — | — | — | runbook drafted; consult `sweep-lanes` served=claude-fable-5-2 (127,531 in uncached / 4,544 out), outcome=adopted — six runbook fixes applied |
| 2026-12-07 | TASK-0151 | — | — | — | claimed 31b2d80, spec 077 c5aa8e6; phases 1–3 dispatched to sonnet-implementer (served claude-sonnet-5-5 each, transcript-verified); phase 4 (AC5 note) orchestrator-owned |
| 2026-12-07 | TASK-0151 | #164 | bfeb66b | $6.59 total (orchestrator $3.95, advisor $1.20, implementers $1.44) | merged; Done via spec-bridge sync; AC5 note above — lever saves 12% at one consult, break-even ~1.6 |
