---
id: TASK-0151
title: >-
  pdlc: integrate the advisor tool (Fable) at named checkpoints, opt-in and
  recorded
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08T03:21:00Z'
updated_date: '2026-12-08T04:18:00Z'
labels:
  - pdlc
  - tiers
  - cost
dependencies:
  - TASK-0150
priority: medium
ordinal: 178000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Claude Code's /advisor sets a user-level advisorModel (here "fable" in ~/.claude/settings.json). The session model can then call a no-parameter advisor tool that forwards the whole transcript to the stronger model. A plugin cannot set it. Observed 2026-12-07: a Sonnet 5.5 subagent reported having the advisor tool (self-report, not transcript-verified). Which model served the advisor was not verified.

Main lever: run the pdlc:sweep orchestrator on Opus and consult Fable only at named checkpoints, instead of running the whole orchestrator session on Fable. Field record: docs/design/board-cost-test-runbook.md logs a Fable orchestrator at $184.17 with ~347k average context per request, at 2x Opus unit price. Each consult forwards that context, so consults must be few, named, and front-loaded or trigger-based.

Candidate checkpoints:
- sweep: after drafting lanes and tiers, before operator sign-off.
- sweep: before resolving a non-trivial merge conflict.
- sweep implementer: when stuck, e.g. two failed attempts at the same gate.
- refactor-triage: between EVALUATE and TRIAGE.
- design-rounds: before Phase 5 spec.
- pr-review-sweep: after first-pass triage, before CARD.

Guardrails:
- A consult never satisfies an operator checkpoint.
- A consult never licenses inline implementation or skipping a tier escalation. This is the same hole as the refused knowledge-shaped exemption.
- Guidance is conditional on the advisor tool being present, and is a no-op otherwise.
- It is also a no-op when the session model is already the advisor model.

Config: use a top-level advisor key in .claude/model-tiers.json, never under tiers, or tiers.mjs would generate an advisor-implementer. validateConfig only reads tiers, defaultTier and escalationTier, so a top-level key passes.

Open question for the operator: can Sonnet plus advisor replace some opus escalations? This needs a bake-off (TASK-0146 is the precedent). It is not a default.

Spec: specs/077-advisor-checkpoints
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The sweep, refactor-triage, design-rounds and pr-review-sweep skills name their advisor checkpoints, conditional on the advisor tool being present
- [x] #2 Doctrine states that an advisor consult never satisfies an operator checkpoint and never licenses inline work or a skipped escalation
- [x] #3 Each consult leaves a machine-findable board line: Advisor: phase=<phase> served=<model-id> outcome=<adopted|diverged>
- [x] #4 model-tiers.json accepts a top-level advisor key (model and consultAt) without generating an agent def; tiers.mjs --check warns when the key is set but the host advisorModel is absent
- [x] #5 A dated cost note compares an Opus+advisor orchestrator run against the Fable-orchestrator baseline in board-cost-test-runbook.md before any default changes
- [x] #6 Marketplace and edited skill versions are bumped per docs/releasing.md, and the planted AGENTS.md Model tiers section mentions the advisor
- [x] #7 Spec phase: Config key and check
- [x] #8 Spec phase: Doctrine
- [x] #9 Spec phase: Grounding
- [x] #10 Spec phase: Cost note
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Advisor: phase=sweep-lanes served=claude-fable-5-2 outcome=adopted

Dispatch: tier=sonnet pinned=claude-sonnet-5-5 served=claude-sonnet-5-5

Phase 1 (798c29d): served model transcript-verified. Its transcript records advisorModel=claude-fable-5-2 on every Sonnet request with no advisor_message iteration, which transcript-confirms the card's 2026-12-07 self-report: a Sonnet subagent carries the advisor tool. 12 requests, 603k cache-read, 384k cache-write, 12.9k out.

Dispatch: tier=sonnet pinned=claude-sonnet-5-5 served=claude-sonnet-5-5

Phase 2 (701aba1..e2d8103): served model transcript-verified, no advisor consult. 20 requests, 1.56M cache-read, 95k cache-write, 10.2k out. Re-planted with --peer backlog only (.pdlc lists only backlog; spec-kit would add an unrelated block). pr-review-sweep's record is named 'triage record', so the line goes there.

Dispatch: tier=sonnet pinned=claude-sonnet-5-5 served=claude-sonnet-5-5

Phase 3 (e68ff62): wiki re-ground of 16 NEEDS-REVIEW notes dispatched to sonnet-implementer instead of done inline by the orchestrator (plan.md said orchestrator) — cost: the orchestrator context was ~300k. 7 RE-PIN-ONLY notes run by the orchestrator (ff5bd1e). Served model transcript-verified, no advisor consult.

spec-bridge sync: Config key and check: 2/2 · Doctrine: 5/5 · Grounding: 1/1 · Cost note: 1/1 — status In Progress → Done
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
All spec tasks complete (Config key and check: 2/2 · Doctrine: 5/5 · Grounding: 1/1 · Cost note: 1/1). Derived Done by spec-bridge sync.
<!-- SECTION:FINAL_SUMMARY:END -->
