---
id: TASK-0157
title: 'praxisflux 2.0.0: require Backlog.md 2.0.5 or later'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-22T19:02:00Z'
updated_date: '2026-12-24T21:05:30Z'
field_updated_at:
  status: '2026-12-24T20:21:54.653Z'
  assignee: '2026-12-24T19:59:01.482Z'
  content: '2026-12-24T21:05:30.751Z'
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
workflow_history:
  - at: '2026-12-24T19:59:01Z'
    from: To Do
    status: In Progress
  - at: '2026-12-24T20:21:54Z'
    checked: {ac: [1, 2, 3, 4, 5, 6, 7]}
  - at: '2026-12-24T20:21:54Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Operator decision 2026-12-22: Backlog.md 2.0.5 is the minimum version, and this is a major release. Supporting 1.x beside 2.x would need version checks for the guide command and every new verb, and a 1.x edit to a 2.x card leaves stale the per-field times that 2.x uses to pick the latest change across branches. Dropping 1.x breaks existing Backlog.md hosts. Versions are lockstep, so the major applies to the whole marketplace, not only pdlc. Jira hosts must see no change.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Bootstrap checks the installed Backlog.md version when that peer is opted in, and stops with an upgrade instruction below 2.0.5
- [x] #2 Bootstrap never runs a command that migrates host data before the operator agrees
- [x] #3 board:init does not add a Backlog block to a CLAUDE.md pointer file
- [x] #4 The planted Backlog.md block and docs/board-verbs.md describe 2.x behavior and name backlog agent-instructions
- [x] #5 docs/releasing.md has a 2.0.0 migration section for downstream hosts, including commit first, migrate once, and MCP removal
- [x] #6 A Jira host needs no backlog binary and gets no version check
- [x] #7 Marketplace version is 2.0.0 through sync-version.mjs; edited skill versions bumped; wiki re-pinned; gates green
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Dispatch tier: sonnet. No spec dir: docs/design/backlog-2.0-adoption.md plus this plan settle every judgment call.

Evidence from 2.0.5 in disposable repos, 2026-12-24. On a 1.x board, only `--version`, `doctor` and `--help` leave files unchanged. `agent-instructions`, `config list`, `init` and `task list` migrate data. `init --defaults` appends a block to a CLAUDE.md pointer file; `init --defaults --no-agent-instructions` writes only `backlog/`. A 1.x board has no `backlog_data_version` in its config.

1. Add pdlc/scripts/backlog-floor.mjs. It runs only `backlog --version`, compares it with 2.0.5 numerically, and reads the config file to classify board data as none, 1.x or 2.x. It prints JSON and exits nonzero below the floor or when the binary is absent. It never runs a migrating command. Add tests with a stub binary.
2. Bootstrap skill: run the check only when the Backlog.md peer is opted in. Below the floor, stop before any write and give the upgrade command. On 1.x data, require a clean tree, run `backlog doctor`, ask, and migrate only after a yes. Run init with `--defaults --no-agent-instructions`.
3. plant.mjs and the gates stay free of the backlog binary, so Jira hosts see no check.
4. Planted Backlog.md block and docs/board-verbs.md: 2.x behavior, minimum version, `backlog agent-instructions`.
5. docs/releasing.md: 2.0.0 migration section for downstream hosts.
6. Release 2.0.0 through sync-version.mjs, skill bumps, re-plant this repo, wiki re-ground.
7. Live check on real 2.0.5: fresh host, 1.x host, Jira host.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Advisor: phase=unscheduled-pre-dispatch served=claude-fable-5-2 outcome=adopted

Advisor: phase=unscheduled-pre-implementation served=claude-fable-5-2 outcome=adopted

Advisor: phase=unscheduled-pre-handback served=claude-fable-5-2 outcome=adopted

Live verification on real 1.55.3 and 2.0.5 binaries in disposable repos. The floor script reported below-floor, ok and absent correctly. Board data was classified correctly in all three config locations. No file changed before the migrating command. A fresh init wrote only backlog/ and left the CLAUDE.md pointer unchanged. A Jira host planted with no backlog on PATH. `claude mcp get backlog` against a wired entry left a 1.x board unchanged. The backup route for untracked boards was exercised, including a restore to 1.x.

Not exercised: the bootstrap skill followed end to end by an agent, and the Windows shim path.

Scope addition: docs/orchestration/n8n-pilot/runner.mjs used an init flag that 2.0.5 rejects. Fixed here because this release sets the floor.

Bootstrap trials, 2026-12-24. Round 1 ran the skill end to end on disposable clones of ctrl-forge, akashic, promptworld and tamagotchi (no remotes, scratch HOME). It found that a forced re-plant deleted text added inside a legacy block, that a declined migration still planted instructions that migrate the board, that a tracked config did not prove tracked tasks, that duplicate IDs had no repair path, and that each forced replace added a blank line. All fixed, with plant.mjs --diff added. Round 2 ran promptworld, tamagotchi (declined) and akashic on fresh clones with new agents. The orchestrator checked the files: the promptworld additions survive word for word outside the block, tamagotchi is identical to the original, the akashic backup matches the original. The last wording fixes (9d267ad3) came after round 2 and were reviewed but not run live. All 7 trial agents served claude-sonnet-5-6; their 13 unscheduled advisor consults, all served by claude-fable-5-2, concerned the trials and not this change.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Advisor: phase=unscheduled-pre-fix served=claude-fable-5-2 outcome=adopted

Advisor: phase=unscheduled-pre-fix-handback served=claude-fable-5-2 outcome=adopted
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
praxisflux 2.0.0 requires Backlog.md 2.0.5 or later for Backlog.md hosts. Bootstrap checks the version with a script that runs only backlog --version, stops below the floor before any write, and migrates 1.x data only after consent, with git or a verified backup as the restore point. Init no longer writes to CLAUDE.md. The planted block and board-verbs describe 2.x. docs/releasing.md has the downstream migration guide. Jira hosts get no version check. Verified on real binaries; 1467 tests and all gates pass. Merging publishes 2.0.0. Follow-ups: TASK-0158, TASK-0159.
<!-- SECTION:FINAL_SUMMARY:END -->
