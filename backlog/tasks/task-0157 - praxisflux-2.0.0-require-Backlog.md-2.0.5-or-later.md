---
id: TASK-0157
title: 'praxisflux 2.0.0: require Backlog.md 2.0.5 or later'
status: To Do
assignee: []
created_date: '2026-12-22T19:02:00Z'
labels:
  - pdlc
  - feature
dependencies:
  - TASK-0155
  - TASK-0156
references:
  - docs/releasing.md
  - docs/design/backlog-2.0-adoption.md
priority: high
type: feature
ordinal: 183000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Operator decision 2026-12-22: Backlog.md 2.0.5 is the minimum version, and this is a major release. Supporting 1.x beside 2.x would need version checks for the guide command and every new verb, and a 1.x edit to a 2.x card leaves stale the per-field times that 2.x uses to pick the latest change across branches. Dropping 1.x breaks existing Backlog.md hosts. Versions are lockstep, so the major applies to the whole marketplace, not only pdlc. Jira hosts must see no change.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Bootstrap checks the installed Backlog.md version when that peer is opted in, and stops with an upgrade instruction below 2.0.5
- [ ] #2 Bootstrap never runs a command that migrates host data before the operator agrees
- [ ] #3 board:init does not add a Backlog block to a CLAUDE.md pointer file
- [ ] #4 The planted Backlog.md block and docs/board-verbs.md describe 2.x behavior and name backlog agent-instructions
- [ ] #5 docs/releasing.md has a 2.0.0 migration section for downstream hosts, including commit first, migrate once, and MCP removal
- [ ] #6 A Jira host needs no backlog binary and gets no version check
- [ ] #7 Marketplace version is 2.0.0 through sync-version.mjs; edited skill versions bumped; wiki re-pinned; gates green
<!-- AC:END -->
