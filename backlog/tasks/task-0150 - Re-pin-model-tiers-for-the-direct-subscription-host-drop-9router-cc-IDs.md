---
id: TASK-0150
title: Re-pin model tiers for the direct-subscription host (drop 9router cc/ IDs)
status: To Do
assignee: []
created_date: '2026-12-08T03:20:00Z'
labels:
  - pdlc
  - tiers
dependencies: []
priority: high
type: bug
ordinal: 177000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
On 2026-12-07 the operator moved this checkout off 9router to a direct Claude subscription (ANTHROPIC_BASE_URL=https://api.anthropic.com). Every .claude/model-tiers.json pin is in 9router form (cc/ prefix, [1m] suffix), so every <tier>-implementer dispatch now fails with model_not_found (observed 2026-12-07 for haiku and sonnet). The config's _comment also still describes the 9router host. Kimi (kimi/kimi-for-coding) was reachable only through the 9router gateway.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every Claude tier in .claude/model-tiers.json pins an ID the direct subscription accepts (bare API ID, no cc/ prefix, no [1m] suffix)
- [ ] #2 The kimi tier is removed, and no doc or agent def still dispatches to it
- [ ] #3 The _comment states the direct-subscription host form and the date it was verified
- [ ] #4 node pdlc/scripts/tiers.mjs --root . --check exits 0 after regeneration
- [ ] #5 A dispatch through each regenerated tier serves its pinned model, confirmed from the transcript
<!-- AC:END -->
