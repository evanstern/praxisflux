---
id: TASK-0155
title: >-
  Backlog.md 2.x compatibility: labels parser, sync ordering, claims, paging,
  dead MCP wiring
status: To Do
assignee: []
created_date: '2026-12-22T19:02:00Z'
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
- [ ] #1 A card with a nested labels key under field_updated_at projects its real labels, proven by a 2.x-shaped fixture
- [ ] #2 The sync plan emits acceptance-criteria commands before the status move and the progress note last; executing it on 2.0.5 moves a spec-complete card to Done in one pass
- [ ] #3 When a human-authored criterion is unchecked, sync reports it, leaves the card open, writes no note claiming Done, and never passes --force
- [ ] #4 Claim doctrine reads the holder first; a repeated own claim succeeds, a foreign claim stops, and nothing passes --take-over automatically
- [ ] #5 board:list and duplicate-check guidance cannot silently truncate at 50 rows
- [ ] #6 Bootstrap no longer wires the backlog MCP server; on hosts that carry the bootstrap-written local-scope entry it offers removal, and other scopes are left alone
- [ ] #7 The sweep runbook template names --add-label and --remove-label instead of the nonexistent --labels flag on task edit
- [ ] #8 Behavior on a 1.55.3 host is unchanged except for the removed MCP step and the corrected sync order
- [ ] #9 Wiki re-pinned; marketplace and edited skill versions bumped without a major; gates green
<!-- AC:END -->
