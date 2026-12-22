---
id: TASK-0158
title: >-
  Tracker port: board:ready and holder-aware board:claim as optional
  capabilities
status: To Do
assignee: []
created_date: '2026-12-22T19:02:00Z'
labels:
  - pdlc-sweep
  - chassis
  - feature
dependencies:
  - TASK-0141
  - TASK-0157
references:
  - docs/design/backlog-2.0-adoption.md
priority: medium
type: feature
ordinal: 184000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Sweep lanes are ordered by hand, and two sessions can claim one card without noticing. Backlog.md 2.x exposes ready work, dependency steps and the current holder. These must be additive: Jira and future trackers keep working without them. Claim detection stays weak while every session signs as @claude.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 board:ready returns unblocked cards and what each unlocks, through the tracker port
- [ ] #2 board:claim reports the current holder before any change, and a foreign holder stops the claim
- [ ] #3 A session can tell its own claim from another session claim
- [ ] #4 Both are optional capabilities, never port floors; an adapter without them uses a documented fallback
- [ ] #5 The Jira mapping is verified against a live site, or the fallback is recorded
- [ ] #6 Gate verdicts are identical with and without the capabilities, and no gate runs the backlog binary
- [ ] #7 pdlc:sweep drafts lanes from board:ready when it is present; operator sign-off is unchanged
<!-- AC:END -->
