---
id: TASK-0152
title: >-
  pdlc:bootstrap wires the backlog MCP server (local scope) when Backlog.md is
  opted in
status: Done
assignee:
  - '@claude'
created_date: '2026-12-08T04:08:00Z'
updated_date: '2026-12-08T04:37:00Z'
labels:
  - pdlc
dependencies: []
ordinal: 179000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Operator moved the backlog MCP server from user scope to per-project local scope to save session-start context (its instructions make every session read a resource). Bootstrap should wire it for each Backlog.md-opted project so new projects don't need a manual claude mcp add.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Bootstrap's Backlog.md opt-in wires the backlog MCP server via claude mcp add -s local, as a step separate from the backlog/ init skip
- [x] #2 Wiring is idempotent: claude mcp get backlog from <root> is checked first and any existing scope is left alone
- [x] #3 No claude CLI on PATH: the step is skipped and reported, not failed
- [x] #4 Output gate verifies claude mcp get backlog from <root> and reports created/skipped
- [x] #5 Skill version and marketplace version bumped; check-version-bump and check-docs pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Dispatch SKILL.md edit (sonnet tier): new Backlog.md MCP wiring step + output-gate verify + report line
2. Bump skill version 0.15.0->0.16.0 and marketplace 1.2.0->1.3.0 (sync-version.mjs)
3. Rebuild dist if tracked; run check-version-bump, check-docs, wiki freshness
4. PR
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Dispatch: tier=sonnet pinned=claude-sonnet-5-5 served=claude-sonnet-5-5
Dispatch: tier=sonnet pinned=claude-sonnet-5-5 served=claude-sonnet-5-5
claude mcp exit codes probed in a scratch dir: get absent=1, get present=0, duplicate add=1.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
pdlc:bootstrap 0.17.0 (release 1.4.0) wires the backlog MCP server at Claude Code local scope when the Backlog.md peer is opted in: get-then-add, idempotent at any scope, skips without the claude CLI, verified in the output gate. Merged as PR 165 (7a9c72f).
<!-- SECTION:FINAL_SUMMARY:END -->
