---
name: pdlc-grounding-block
description: What pdlc:bootstrap actually plants into a host AGENTS.md (with a CLAUDE.md pointer) — the marked-block mechanism (compose, refresh wholesale, honest drift), the 101 principles and their per-peer mappings, the corpus-loading and Gates rules, and the model-tier section whose ladder lives in .claude/model-tiers.json while the block carries the dispatch obligation, its refused knowledge-shaped exemption, the Dispatch: record marker a gate reads, and the consult-only advisor rule.
kind: concept
sources:
  - pdlc/templates/AGENTS.md@15875f1e2e27064ff65e4653d32a4e2f42837b59
  - pdlc/templates/model-tiers.json@91a10f95852df97840edc593fb354a9e1286d16c
  - pdlc/scripts/tiers.mjs@2fc36684d61f762f94495f0e816339006894bb69
---

# The planted PDLC grounding block

What [[pdlc-plugin]]'s `bootstrap` skill writes into a host's `AGENTS.md`, and why. Split
summary-style off the parent at the 8,000-char cap.

## A marked block, not a file

Everything planted rides between `<!-- pdlc:grounding BEGIN/END -->` markers rendered from
`pdlc/templates/AGENTS.md` — one decision buying three behaviors:

- **Compose with an existing `AGENTS.md`** — appended, never clobbered (a legacy `CLAUDE.md`
  block migrates only under `--force`).
- **Refresh wholesale on update** — the block is boilerplate; user edits belong *outside* the markers.
- **Honest drift handling** — a block differing from the render reports `drifted` and is
  never overwritten without `--force`; the skill diffs and gets consent.

Peer conventions are nested `pdlc:peer:backlog`/`pdlc:peer:spec-kit`/`pdlc:peer:jira`
sub-blocks, stripped at render time unless opted in.

## The 101 principles and their peer mappings

The block's "Rules that always hold" carry the foundational praxis principles from
`docs/principles.md` — **artifact-grounded action** (no action without a durable paper
trail / real evidence) and **one TASK, one PR** (a SUBTASK never gets its own PR) — so every
bootstrapped project inherits them; each peer sub-block adds that system's mapping
(Backlog.md dotted-id subtasks ride the parent's PR; Spec Kit phases are not PR boundaries).
Since 0.16.0 the one-TASK-one-PR rule carries P2's ratified refinements — the three-tier
model and the reason-to-approve test (no PR without a stated reason for a human to
approve); `test/pdlc.test.mjs` asserts both. Since bootstrap 0.15.0 (spec 076) the Backlog
peer block's landing rule is **board edits ride the task's own branch**: a task's claim,
notes, AC ticks, dispatch lines, and Done flip all land as commits on that task's branch
and merge with its PR — never as a separate commit on the default branch. Edits not tied
to one task (new cards, triage, sweep logs) still batch into one `board: sync` commit per
session or sweep, and main's board is expected to lag an open branch's. This replaces the
earlier **two-track landing rule** (TASK-85, since bootstrap 0.8.0), whose carve-out for
the claim flip (spec 057) split the board and the spec dir across checkouts — exactly what
the bridge gate reported; folding the claim flip onto the branch with the rest of a task's
board edits removes the split instead of carving around it.

## Corpus-loading and Gates

Since 0.14.0 the rules also carry a **corpus-loading** rule — [[grounded-corpus-spec]] v2
consumption always-on (INDEX-first routing, just-in-time notes, `CAPSULES.md`).
Since 0.34.0 (bootstrap 0.6.0) the **Gates** rule states ship-reality instead of a blanket
"plugins ship Stop hooks" overclaim (TASK-60): spec-bridge, educate, explainer, research,
reorient, and team-review ship Stop hooks; grounding-wiki's freshness gate runs as check scripts and
CI, not a hook — a bootstrapped host is never told a gate exists that nothing installs.

## Model tiers — posture in the block, ladder in config

Since 0.52.0 (bootstrap 0.9.0) the block plants a **`## Model tiers` section** (TASK-91),
and since 0.55.0 (bootstrap 0.11.0) it carries **posture, not a ladder** (TASK-106):
thinking is Opus/Fable-tier, execution is Sonnet/Haiku-tier, escalation an operator
checkpoint.

Since 0.63.1 (spec 066 R1/R4) that section's **grammatical subject is the reader**: it had
opened *"A sweep dispatches…"*, so a session that arrived any other way read it as
inapplicable. It now opens on the obligation: implementation work is dispatched to an implementer agent at the
task's tier, your own hands do not do it, **however this work reached you** — through
`pdlc:sweep`, a handoff document, or a direct operator request — and if you are holding a
spec, a task id, or a handoff and are about to edit the files it names, the next action is a
dispatch, not an edit. Same posture, binding on any reader.

Alongside it the block carries a **positive rejection record**: there is no
"this one is knowledge-shaped" exemption — *considered and refused*. Doctrine, prose, and docs edits dispatch like everything else — the 2026-07-30
`docs/design/sweep-cost-levers-runbook.md` dispatched TASK-86/87/88, all pure prose edits to
a SKILL.md, to an opus implementer rather than inline. "Knowledge-shaped" is not a boundary:
any lane can be argued into it after the fact — exactly how the 2026-09-10 Lane 4 miss
(`docs/design/lane-4-dispatch-gap.md`) would be legitimized. Where inline is right it is an **operator checkpoint recorded
before the work**, structurally identical to a tier escalation rather than a new category.
The ruling is in the text because readers look for permission where rules are stated.

The ladder moved to **`.claude/model-tiers.json`**, which
`pdlc/scripts/tiers.mjs` compiles into `.claude/agents/<tier>-implementer.md`. Config alone cannot
drive dispatch: only an agent definition's frontmatter `model:` (or the dispatch-call
parameter) reaches the harness. Keeping the ladder out of the block makes a model bump a
one-line edit plus a regenerate, not a re-plant + `--force` — and the tier map is deliberately **open**, so a `fable`
tier, or a family that did not exist when the plugin shipped, is a config key rather than a
code change.

Three 2026-08-10 dogfood findings are doctrine:

- **Model IDs are host-form.** A 9router host rejected both `claude-sonnet-5` and the
  `sonnet` alias in agent-def frontmatter, accepting `cc/claude-sonnet-5[1m]`. Bootstrap
  resolves the ID *and* the host's ID form against the live harness (standing source: the
  `claude-api` skill), never from memory.
- **Both pin mechanisms have failed in the field** — the dispatch-call parameter ignored on
  2026-07-31, the frontmatter pin rejecting a valid ID on 2026-08-10 — so the rule is verifying
  the **served** model from a transcript.
- **The agent registry is read at session start**, so a regenerated definition does not take
  effect until the session restarts; an edited tier keeps dispatching its old pin until then.

Since 0.63.1 verifying the served model has a **durable residue**, not just an instruction:
the block specifies the record's marker line exactly, one per dispatch, as a deliberate
sibling of the `Spec:` marker —

```
Dispatch: tier=<tier> pinned=<model-id> served=<model-id>
```

— with `served=` a **bare ID read from the transcript**; a placeholder (`TBD`, `pending`)
does not count, and neither does prose trailing the ID. The block states why it is the only
thing that could work: an inline-implemented task leaves artifacts *identical* to a
dispatched one — same commits, same spec dir, same ticked boxes — so `served=` is the sole
residue separating them, and a task's PR is **not merge-ready without it**. Specifying the
form is what makes it machine-findable, and
[[spec-bridge-plugin]]'s gate reads it: a claimed card lacking one is reported, opt-in via
`"requireDispatchRecord": true` in `.spec-bridge.json`. The doctrine that mandates the record
lives here; the half that judges it lives in the plugin that already walks board cards.

Since 1.3.0 (spec 077) the section adds **"The advisor — consult, never delegate"**: a host
`advisorModel` gives the session an `advisor` tool; consults happen only at named
checkpoints, never satisfy an operator checkpoint or license inline work, and are logged as
`Advisor: phase=<id> served=<model-id> outcome=<adopted|diverged>`. The optional top-level
`advisor` key in `.claude/model-tiers.json` opts in; `tiers.mjs` validates it and never
generates an agent definition for it.

## Connections

- Parent note: [[pdlc-plugin]] — the plugin, its skills, and `scripts/plant.mjs`.
- [[pdlc-sweep]] — the consumer: Phase 1 reads the tier config this block points at.
- [[spec-bridge-plugin]] — reads the `Dispatch:` marker this block specifies.
- [[grounded-corpus-spec]] — the corpus-loading rule's contract.
- [[gates-convention]] — the Gates rule's wider shape across the suite.
