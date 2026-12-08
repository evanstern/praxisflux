# Spec 077 — Advisor checkpoints (TASK-0151)

## Problem

Claude Code's `/advisor` command sets a user-level `advisorModel` (here `"fable"` in
`~/.claude/settings.json`). A session with that set gets a no-parameter `advisor` tool,
which forwards the whole transcript to the stronger model. A plugin cannot set it.

The cost lever: run the `pdlc:sweep` orchestrator on Opus and consult Fable only at named
checkpoints, instead of running the whole orchestrator session on Fable. The baseline in
`docs/design/board-cost-test-runbook.md` logs a Fable orchestrator at $184.17, ~361k
average context, 2× Opus unit price.

Observed 2026-12-07 in this sweep's own transcript: a consult is recorded as a
`message.usage.iterations[]` entry with `type: "advisor_message"` and
`model: "claude-fable-5-2"`. Its input is **not cache-read**: one consult cost 127,531
uncached input tokens plus 4,544 output. So every consult pays the full context at Fable's
uncached price. Consults must be few, named, and placed where judgment matters.

PDLC has no doctrine for this today. Skills do not name checkpoints, consults leave no
board residue, the config cannot declare an advisor, and nothing guards against a consult
being used as a substitute for an operator decision or an implementer dispatch.

## Requirements

### R1 — Named checkpoints (AC1)

Each skill names its advisor checkpoints with a stable checkpoint ID, in a short
`### Advisor checkpoints` subsection (or an inline paragraph at the step, plus that
subsection listing them). The IDs are:

| ID | Skill | Where |
|----|-------|-------|
| `sweep-lanes` | sweep | Phase 1, after lanes and tiers are drafted, before operator sign-off |
| `sweep-conflict` | sweep | Execute step 7, before resolving a non-trivial merge conflict |
| `implementer-stuck` | implementer agent (`pdlc/templates/implementer-agent.md`) | after two failed attempts at the same gate or test |
| `triage-pre-triage` | refactor-triage | between Phase 2 EVALUATE and Phase 3 TRIAGE |
| `design-pre-spec` | design-rounds | before Phase 5 SPEC AND HAND OFF |
| `review-pre-card` | pr-review-sweep | after Phase 2 TRIAGE, before Phase 3 CARD |

Every checkpoint is **conditional**:
- No `advisor` tool in the session → the checkpoint is a no-op. Write no line.
- The session model already is the advisor model → no-op. Write no line.
- The host config's `advisor.consultAt` (R4) is set and omits the ID → no-op.

### R2 — Guardrails (AC2)

Doctrine states, canonically in the planted `## Model tiers` section and by reference in
each skill:
- A consult **never satisfies an operator checkpoint.** Sign-off, tier escalation, lane
  amendment, triage verdicts and design selection stay the operator's.
- A consult **never licenses inline implementation, and never licenses skipping a tier
  escalation.** This is the same hole as the refused "knowledge-shaped" exemption. Advice
  that says "just do it inline" or "sonnet can handle it" changes nothing about dispatch.
- Consults are **few and named.** Each forwards the whole transcript, uncached. An
  unscheduled consult (one not at a named checkpoint) is allowed but must be logged as
  such (R3).
- Advice is weighed, not obeyed. Where the session follows evidence over the advice, it
  records `outcome=diverged`.

### R3 — Machine-findable board line (AC3)

Each consult leaves exactly one line:

```
Advisor: phase=<checkpoint-id> served=<model-id> outcome=<adopted|diverged>
```

- `phase` is an R1 ID, or `unscheduled-<kebab-reason>` for any other consult.
- `served` is a bare model ID read from the transcript: the `model` field of the
  `usage.iterations[]` entry whose `type` is `advisor_message`. Never a placeholder, never
  the alias from settings.
- `outcome=adopted` when the advice was followed in substance (wholly or mostly);
  `diverged` otherwise.
- Where it goes: appended to the board task's notes (`backlog task edit <id>
  --append-notes`) when a task exists. refactor-triage's `triage-pre-triage` and
  pr-review-sweep's `review-pre-card` happen before cards exist; their line goes into the
  skill's own record artifact (the triage record / the review-sweep record), same grammar.
- On a task branch, the line rides the task branch, like every other board edit.

### R4 — Config key and `--check` warning (AC4)

`.claude/model-tiers.json` accepts an optional top-level key:

```json
"advisor": { "model": "claude-fable-5-2", "consultAt": ["sweep-lanes", "sweep-conflict"] }
```

- `advisor` must be an object. `advisor.model` is a required non-empty string.
  `advisor.consultAt` is optional; when present it is a non-empty array of non-empty
  strings. Absent `consultAt` means every R1 checkpoint is active. Invalid shapes throw a
  named error (exit 2), like the tier errors.
- `advisor` is **never** a tier: `generate` writes no `advisor-implementer.md`, and the
  report's `agents` map never contains it.
- `tiers.mjs` exports the R1 IDs as `ADVISOR_CHECKPOINTS`. An unknown `consultAt` entry
  produces a warning, not an error.
- The report gains an `advisor` field: `null` when the key is absent; otherwise
  `{ model, consultAt, hostAdvisorModel, warnings }`.
- `hostAdvisorModel` is the first `advisorModel` string found in, in order:
  `<root>/.claude/settings.local.json`, `<root>/.claude/settings.json`,
  `<home>/.claude/settings.json` (home = `os.homedir()`, overridable by a `homeDir`
  option for tests). Unreadable or invalid-JSON files are skipped. `null` when none.
- When `advisor` is set and `hostAdvisorModel` is `null`, a warning says the advisor
  checkpoints are no-ops on this host until `/advisor` sets one.
- **Warnings are report-only.** They print to stderr and appear in the report. They never
  change the exit code in check or write mode. CI has no `~/.claude/settings.json`; a
  nonzero exit would break CI the moment a host sets the key.

### R5 — Cost note (AC5)

A dated cost note compares an Opus+advisor orchestrator run (this sweep) against the
Fable-orchestrator baseline, before any default changes. It is orchestrator-owned and
lives in `docs/design/advisor-checkpoints-runbook.md` (method fixed in that runbook's
"AC5 cost-note method" section). It is written at sweep-close and is not implementation.

### R6 — Versions and planted doctrine (AC6)

- Marketplace version 1.2.0 → 1.3.0 (`node scripts/sync-version.mjs 1.3.0`): a new config
  key and new doctrine.
- Each edited skill's `version:` bumps a minor: sweep 0.27.0→0.28.0, refactor-triage
  0.3.2→0.4.0, design-rounds 0.1.0→0.2.0, pr-review-sweep 0.2.0→0.3.0, bootstrap
  0.15.0→0.16.0.
- `pdlc/templates/AGENTS.md` `## Model tiers` gains an advisor subsection carrying R2 and
  R3. This repo's `AGENTS.md` is re-planted from it in the same PR.
- `pdlc/skills/bootstrap/SKILL.md` `## Model tiers` documents the `advisor` key as opt-in
  and never planted by default. `pdlc/templates/model-tiers.json` stays without it.
- This repo's `.claude/model-tiers.json` opts in: `"advisor": { "model": "claude-fable-5-2" }`.
- The implementer template change regenerates `.claude/agents/*.md`; `tiers.mjs --check`
  stays exit 0 on the branch.

## Out of scope

- Whether Sonnet plus advisor can replace some opus escalations. It needs a bake-off
  (TASK-0146 precedent). No default changes here.
- A spec-bridge gate that requires `Advisor:` lines. The line is machine-findable; gating
  on it is a later decision.

## Done means

AC1–AC6 on the TASK-0151 card are checked, each against the artifact named above.
