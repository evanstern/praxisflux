---
id: TASK-0155
title: >-
  Backlog.md 2.x compatibility: labels parser, sync ordering, claims, paging,
  dead MCP wiring
status: Done
assignee:
  - '@claude'
created_date: '2026-12-22T19:02:00Z'
updated_date: '2026-12-22T19:51:00Z'
labels:
  - spec-bridge
  - pdlc
  - bug
dependencies: []
references:
  - docs/design/backlog-2.0-adoption.md
priority: high
type: bug
ordinal: 181000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Bootstrap installs `backlog.md` unpinned, so new hosts already run 2.x and hit these breaks today. The worst is silent: the mirror loses the `paused` label, so a sweep can treat a paused task as live. All 1418 tests pass on a migrated repo because no fixture uses the 2.x file format. Evidence and reproductions are in the findings doc, breaks 1 to 6. Every fix must also work on 1.55.3, because this card ships before the version floor.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A card with a nested labels key under field_updated_at projects its real labels, proven by a 2.x-shaped fixture
- [x] #2 The sync plan emits acceptance-criteria commands before the status move and the progress note last; executing it on 2.0.5 moves a spec-complete card to Done in one pass
- [x] #3 When a human-authored criterion is unchecked, sync reports it, leaves the card open, writes no note claiming Done, and never passes --force
- [x] #4 Claim doctrine reads the holder first; a repeated own claim succeeds, a foreign claim stops, and nothing passes --take-over automatically
- [x] #5 board:list and duplicate-check guidance cannot silently truncate at 50 rows
- [x] #6 Bootstrap no longer wires the backlog MCP server; on hosts that carry the bootstrap-written local-scope entry it offers removal, and other scopes are left alone
- [x] #7 The sweep runbook template names --add-label and --remove-label instead of the nonexistent --labels flag on task edit
- [x] #8 Behavior on a 1.55.3 host is unchanged except for the removed MCP step and the corrected sync order
- [x] #9 Wiki re-pinned; marketplace and edited skill versions bumped without a major; gates green
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Dispatch tier: sonnet. No spec dir: the findings doc plus this plan settle every judgment call.

1. lib/board-mirror.mjs, parseFrontmatterLabels: slice from m.index, not fm.indexOf(m[0]). Add a 2.x-shaped fixture (field_updated_at with nested labels/status/assignee keys, workflow_history with nested status and from keys) to test/board-mirror.test.mjs. Re-vendor lib/ into the plugins.
2. spec-bridge/gates/bridge.mjs, renderBacklog: emit AC removals, additions, checks, unchecks, then the status move, then the note. Verified on 2.0.5: criteria edits are accepted on a Done card, so backwards moves are safe in this order too. Definition of Done items do not block Done on 2.0.5.
3. Hold a Done move while a human-authored criterion is open. Backlog provider only: Jira mirror criteria carry no "Spec phase:" prefix, so a provider-neutral rule would hold every Jira card. planIntents and renderJira output stay byte-identical. planBridge adds `held: [{ id, open: [{ index, text }] }]` for the backlog provider. A held card still gets its phase-AC edits; its note carries no status suffix; with no AC changes it plans nothing. planLinkedTask applies the same hold. cli.mjs prints one stderr line per held card. Indexes reported are post-edit.
4. spec-bridge:sync skill: new order, stop a card's remaining commands on the first failure, report held cards, never pass --force. Allow the lag warning for held cards in the output gate.
5. docs/board-verbs.md: board:list with --exclude-status and --max-count; board:claim reads the holder first; board:ac-check before board:final; board:init unchanged (TASK-0157 owns it).
6. pdlc:sweep step 2 claim rule: free card, claim it; card already held by this lane, status-only edit without -a; any other holder, stop and surface. Never pass --take-over.
7. pdlc:bootstrap: replace the MCP wiring step with an unwire step. Offer removal only for a local-scope entry whose command is `backlog` and args are `mcp start`. Ask first. Leave every other scope alone. Drop the MCP output-gate check that required the server.
8. List commands that truncate: planted AGENTS.md template, runbook template, this repo's AGENTS.md and README. Replace `--labels` in the runbook template with --add-label / --remove-label. Re-plant this repo.
9. Versions: marketplace 1.5.0; sync, sweep, bootstrap skill versions. Wiki re-pin.
10. Orchestrator verifies on real 1.55.3 and 2.0.5 binaries by executing the emitted plan.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Advisor: phase=unscheduled-pre-edit served=claude-fable-5-2 outcome=adopted

Advisor: phase=unscheduled-pre-handback served=claude-fable-5-2 outcome=adopted

Live verification (orchestrator): executed the emitted sync plan on real 1.55.3 and 2.0.5 binaries against four linked cards (spec-complete, open human criterion, backwards move from Done, paused label). Every command exited 0, output was identical on both versions, and a second plan emitted no commands. The paused label reached the mirror on both. On 2.0.5 a status-only edit on a held card succeeds and a foreign claim exits 1. The list and search forms returned all 55 of 55 cards on both.

Not exercised live: the bootstrap unwire step. It is skill prose; its match rule was checked against real `claude mcp get backlog` output, and nothing was removed.

AC #8 is open for the operator: on 1.55.3, sync now holds Done while a human-authored criterion is unchecked, where it previously set Done. AC #3 requires this, but AC #8 does not list it as an exception.

Operator ruling 2026-12-22: accepted. On 1.55.3, sync also holds Done while a human-authored criterion is unchecked. This is a third exception to AC #8.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
praxisflux 1.5.0 works on Backlog.md 1.55.3 and 2.0.5. The mirror reads 2.x labels again, so paused survives. Sync emits criteria, then status, then note, and holds Done while a human-authored criterion is open (Backlog provider only). Claims read the holder first. List guidance no longer truncates at 50 rows. Bootstrap offers to remove the dead MCP server instead of wiring it. Verified by executing the emitted plan on both real binaries; 1426 tests and all gates pass. The unwire step was not exercised live. Follow-ups: TASK-0156, TASK-0157.
<!-- SECTION:FINAL_SUMMARY:END -->
