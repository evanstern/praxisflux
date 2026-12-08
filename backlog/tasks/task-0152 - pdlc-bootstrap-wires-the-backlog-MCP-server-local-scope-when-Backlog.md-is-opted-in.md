---
id: TASK-0152
title: >-
  pdlc:bootstrap wires the backlog MCP server (local scope) when Backlog.md is
  opted in
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-08T04:08:00Z'
updated_date: '2026-12-08T04:08:00Z'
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
- [ ] #1 Bootstrap's Backlog.md opt-in wires the backlog MCP server via claude mcp add -s local, as a step separate from the backlog/ init skip
- [ ] #2 Wiring is idempotent: claude mcp get backlog from <root> is checked first and any existing scope is left alone
- [ ] #3 No claude CLI on PATH: the step is skipped and reported, not failed
- [ ] #4 Output gate verifies claude mcp get backlog from <root> and reports created/skipped
- [ ] #5 Skill version and marketplace version bumped; check-version-bump and check-docs pass
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Dispatch SKILL.md edit (sonnet tier): new Backlog.md MCP wiring step + output-gate verify + report line
2. Bump skill version 0.15.0->0.16.0 and marketplace 1.2.0->1.3.0 (sync-version.mjs)
3. Rebuild dist if tracked; run check-version-bump, check-docs, wiki freshness
4. PR
<!-- SECTION:PLAN:END -->
