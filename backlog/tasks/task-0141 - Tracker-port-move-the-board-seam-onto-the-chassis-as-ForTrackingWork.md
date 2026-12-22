---
id: TASK-0141
title: 'Tracker port: move the board seam onto the chassis as ForTrackingWork'
status: To Do
assignee: []
created_date: 2026-10-13 02:18
updated_date: '2026-12-22T19:02:00Z'
labels:
  - pdlc
  - spec-bridge
  - chassis
  - refactor
dependencies:
  - TASK-0138
references:
  - docs/design/backlog-2.0-adoption.md
  - >-
    backlog/decisions/decision-0002 -
    pdlc-rebuild-one-hexagon-—-a-pdlc-CLI-driving-port-and-four-driven-ports-Tracker-Forge-Spec-Harness.md
  - vault/Ports-and-Adapters-for-PDLC/Analysis-Rebuild-Architecture.md
priority: high
ordinal: 169000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Step 4 of the pdlc rebuild (decision-0002, Accepted). Builds on TASK-0138.

The board seam (specs 052-056: docs/board-verbs.md, lib/board-mirror.mjs providers registry, .board/links.json mirror, statusMap/statusReadMap) becomes the ForTrackingWork port on the chassis. Its read side already follows the pattern; this task finishes the command side: board verbs become pdlc board subcommands executed by adapters, not commands copied into skill prose.

Adapters: backlog-md and jira. Jira keeps the plan/execute split (adapter returns an ordered effect plan for the harness to run via MCP, then a receipt sync) and gains a REST mode if feasible. Settle the backlog-md conflict with the 'never hand-edit Backlog markdown' rule: either contract tests pin the adapter's file output against files the backlog CLI writes, or this adapter keeps the backlog CLI as its own dependency. Record the choice.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 ForTrackingWork is a registered port; backlog-md, jira and an in-memory fake pass one shared contract suite (jira's effect plans are asserted, not executed)
- [ ] #2 Every board verb in docs/board-verbs.md is a pdlc board subcommand; skills call those instead of backlog or Jira tools directly
- [ ] #3 The backlog-md decision (direct file writes vs backlog CLI dependency) is recorded with its evidence
- [ ] #4 The bridge gate reads the receipt exactly as today; existing mirror tests pass unchanged
- [ ] #5 Behavior on Backlog.md and Jira hosts is identical to today
- [ ] #6 Wiki re-pinned; marketplace and edited skill versions bumped; gates green
- [ ] #7 The port supports optional adapter capabilities that callers can query; a missing capability never fails configuration
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-22: evidence for AC #3 in docs/design/backlog-2.0-adoption.md. Backlog.md 2.0 changed the card frontmatter and the file parser silently dropped labels, while every CLI verb kept its spelling. Operator set 2.0.5 as the minimum version (TASK-0157). TASK-0158 and TASK-0159 depend on the optional-capability criterion.
<!-- SECTION:NOTES:END -->
