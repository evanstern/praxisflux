---
id: TASK-0154
title: Move model tiers to Opus 5.6 and Sonnet 5.6; refresh the shipped tier template
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-22T18:43:00Z'
updated_date: '2026-12-22T18:48:00Z'
labels:
  - pdlc
  - tiers
dependencies: []
priority: medium
ordinal: 181000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Opus 5.6 and Sonnet 5.6 are available on this host at the same list price and context window as 5.5, but this repo still pins 5.5. The template that pdlc:bootstrap copies into new hosts is older: Haiku 4.5, Sonnet 5, Opus 5 with an Opus 4.8 fallback. Both configs also describe the Haiku tier as 200K context, which is false for Haiku 5.5 (1M; prompts over 100K tokens bill at a higher rate). Existing hosts are unaffected by the template change: bootstrap plants the config only when it is absent, so each of those hosts edits its own .claude/model-tiers.json. Model IDs were resolved from the claude-api skill and platform.claude.com on 2026-12-22.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 .claude/model-tiers.json pins claude-sonnet-5-6 and claude-opus-5-6, and _comment states the new verification date
- [x] #2 pdlc/templates/model-tiers.json pins claude-haiku-5-5, claude-sonnet-5-6 and claude-opus-5-6, with claude-opus-5-5 as the opus fallback
- [x] #3 Both configs state a 1M context window for the haiku tier, and its caution no longer claims 200K
- [x] #4 node pdlc/scripts/tiers.mjs --root . --check exits 0 after regeneration
- [x] #5 node --test, check-docs, the wiki freshness gate and the version bump gate all pass
- [ ] #6 After merge and a session restart, a dispatch through each tier serves its pinned model, confirmed from the transcript
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Re-pin .claude/model-tiers.json (sonnet, opus), correct the haiku window and caution, update _comment, regenerate the agent definitions.
2. Refresh pdlc/templates/model-tiers.json and the test that asserts its fallback ID.
3. Release patch 1.4.1 with sync-version; re-plant nothing by hand.
4. Run wiki-update for the notes whose pins move.
5. Run every gate, open the PR. After merge and restart, probe each tier (AC 6).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Dispatch: tier=sonnet pinned=claude-sonnet-5-5 served=claude-sonnet-5-5

served= is read from the implementer transcript, not self-report. The 5.6 pins do not reach dispatch until the session restarts.
Commits 0019933 (tier configs, regenerated agent definitions, fallback test, release 1.4.1) and d70a810 (wiki re-pin, no prose changes). The orchestrator reviewed the diff and re-ran every CI check: all exit 0.
Opus 5.6 availability: observed as the orchestrating session model. Sonnet 5.6 availability: read from a probe transcript, 2026-12-22.
AC 6 is open. It needs the merge and a session restart.
<!-- SECTION:NOTES:END -->
