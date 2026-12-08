---
id: TASK-0150
title: Re-pin model tiers for the direct-subscription host (drop 9router cc/ IDs)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08T03:20:00Z'
updated_date: '2026-12-08T03:30:00Z'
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
- [x] #1 Every Claude tier in .claude/model-tiers.json pins an ID the direct subscription accepts (bare API ID, no cc/ prefix, no [1m] suffix)
- [x] #2 The kimi tier is removed, and no doc or agent def still dispatches to it
- [x] #3 The _comment states the direct-subscription host form and the date it was verified
- [x] #4 node pdlc/scripts/tiers.mjs --root . --check exits 0 after regeneration
- [x] #5 A dispatch through each regenerated tier serves its pinned model, confirmed from the transcript
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Rewrite .claude/model-tiers.json pins to bare subscription IDs (haiku claude-haiku-5-5, sonnet claude-sonnet-5-5, opus claude-opus-5-5); drop [1m] suffixes and the opus fallback that only made sense under 9router.
2. Remove the kimi tier and its generated agent def.
3. Rewrite _comment for the direct-subscription host, dated 2026-12-07.
4. Regenerate with tiers.mjs and confirm --check exits 0.
5. Commit; open PR; operator restarts session; probe each tier and record served models.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Dispatch: tier=sonnet pinned=sonnet served=claude-sonnet-5-5
Dispatched via the general-purpose agent with model=sonnet: every generated <tier>-implementer def still pinned a cc/ ID, so each one 404'd (probes 2026-12-07: haiku-implementer, sonnet-implementer). The served model is the implementer's self-report; the transcript was not read.
Commit 339a56f: pins are now claude-haiku-5-5 / claude-sonnet-5-5 / claude-opus-5-5, opus.fallback and the kimi tier are removed, kimi-implementer.md is deleted, and _comment is rewritten. tiers.mjs --check exits 0 (orchestrator re-ran it). node --test 1415/1415; check-docs ok.
AC5 is open. The agent registry is read at session start, so the operator must restart the session before each regenerated tier can be probed and served= confirmed.
Out of scope, operator-owned: ~/.claude/settings.json env still sets ANTHROPIC_DEFAULT_OPUS_MODEL / ANTHROPIC_DEFAULT_HAIKU_MODEL / ANTHROPIC_SMALL_FAST_MODEL to cc/ IDs, which makes haiku-alias agents (e.g. claude-code-guide) 404.

Post-merge probe (PR #163 merged as d73d056, then session restarted, 2026-12-07):
Dispatch: tier=haiku pinned=claude-haiku-5-5 served=claude-haiku-5-5
Dispatch: tier=sonnet pinned=claude-sonnet-5-5 served=claude-sonnet-5-5
Dispatch: tier=opus pinned=claude-opus-5-5 served=claude-opus-5-5
served= is read from each probe transcript's assistant message.model, not from self-report. Each transcript also has an advisor_tool attachment (available=true, model=claude-fable-5-2): tier implementers get the advisor tool, Fable-backed. That attachment is not a served response. This is evidence for TASK-0151.
Operator-owned follow-up done same day: the cc/ ANTHROPIC_DEFAULT_*/SMALL_FAST overrides were removed from ~/.claude/settings.json.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Re-pinned .claude/model-tiers.json for the direct-subscription host after the operator left the 9router gateway. Pins are bare IDs (claude-haiku-5-5, claude-sonnet-5-5, claude-opus-5-5). The 9router-only kimi tier and the opus fallback are removed, and _comment is rewritten. Agent defs were regenerated, tiers.mjs --check exits 0, node --test passed 1415/1415, and check-docs passed. After merge (PR #163) and a session restart, each tier served its pinned model, confirmed from the transcripts. Risk: switching back to a routing proxy needs this config re-pinned to that proxy's accepted form.
<!-- SECTION:FINAL_SUMMARY:END -->
