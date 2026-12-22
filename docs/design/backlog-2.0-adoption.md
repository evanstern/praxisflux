# Backlog.md 2.0 — what broke, what to change, what to adopt

**Status:** accepted by the operator, 2026-12-22. Work is carded as TASK-0155 to TASK-0159, plus an amended TASK-0141.
**Tested:** 2.0.5 (released 2026-12-21) against 1.55.3 (installed), in disposable clones.
**Upstream:** [2.0.0 release](https://github.com/MrLesk/Backlog.md/releases/tag/v2.0.0) ·
[upgrade guide](https://github.com/MrLesk/Backlog.md/blob/v2.0.5/MIGRATING-TO-2.0.md)

Advisor: phase=unscheduled-backlog-2-findings served=claude-fable-5-2 outcome=adopted

## Summary

The board seam mostly held. After migration, the mirror still matched all 77 linked cards, the
bridge gate passed, and the test suite passed (1418 passed, 4 skipped). The tests do not cover the
2.x file format, so they missed the `paused` bug below.

`pdlc:bootstrap` installs `backlog.md` unpinned, so new hosts already get 2.0.

## What broke

| # | Break | Observed on 2.0.5 | Fix |
|---|---|---|---|
| 1 | **The `paused` label disappears from the mirror, silently.** | 2.x adds `field_updated_at:` with a nested `labels:` key. `parseFrontmatterLabels` (`lib/board-mirror.mjs`) finds the right line, then slices from `fm.indexOf("labels:")`, which hits the nested key. It returns `[]`. A sweep that reads the mirror can treat a paused task as live. | Slice from `m.index`. Add 2.x-shaped fixtures. |
| 2 | **`spec-bridge:sync` cannot finish a card in one pass.** | The plan emits `-s Done` before the `--ac` and `--check-ac` commands. 2.x refuses Done while any criterion is unchecked. The plan still appends a note that says "→ Done". | Emit criteria first, status next, note last. Stop on the first failure. |
| 3 | **Unchecked human criteria now block Done.** | Sync never ticks human-authored criteria, so a rerun fails the same way. 1.55.3 accepted the move. | Report the open criteria to the operator. Never pass `--force` automatically. |
| 4 | **Bootstrap wires a dead MCP server.** | 2.0 removed MCP. `backlog mcp start` exits 1. `claude mcp get backlog` reports "Failed to connect" but exits 0, so bootstrap's output gate passes. TASK-0152 shipped this step. | Remove the step. Add an unwire step for hosts that already have it. |
| 5 | **Repeating a claim fails.** | `-a @claude` on a card already held by `@claude` exits 1 and applies nothing, including the status change. 2.x asks for `--take-over <revision>`. | Read the holder first. If this lane holds the card, send a status-only edit. Otherwise stop. Never take over automatically. |
| 6 | **Lists stop at 50 rows.** | On this board, page one of `task list --plain` is all Done cards and shows no open task. `search` also pages. 1.55.3 printed everything. | Filter by status in `board:list`. Pass `--max-count` where a full list matters, such as duplicate checks. |
| 7 | **The guides this repo names are gone.** | `backlog instructions task-creation` and `task-finalization` exit 1. The replacement is `backlog agent-instructions`, which 1.55.3 lacks. | Update `AGENTS.md`. Migration rewrites the marked Backlog block, but not the task-finalization reference in our own text. |

Fixes 1, 2, 3, 5 and 6 work on both 1.55.3 and 2.0.5.

### Already broken on 1.x

- `task edit --labels` does not exist in either version. `pdlc/skills/sweep/templates/runbook.md`
  still names it. Use `--add-label` and `--remove-label`.
- This board has two files that claim TASK-108. `task list` and `search` exit 1 on both versions.
- Archiving a linked card drops it from the projection on both versions, because only
  `backlog/tasks/` is scanned. 2.x files finished cards in `backlog/completed/`.

## Upgrade hazards for this repo

- **Reads migrate files.** `task list`, `task view`, `search` and `instructions overview` each
  rewrote three files: `AGENTS.md`, `backlog/config.yml` and one doc. `AGENTS.md` tells every session
  to run `instructions overview`, so the first session after the upgrade dirties its checkout.
  `doctor` did not migrate.
- **The binary is global.** All worktrees change version at the same time.
- **Mixed versions lose accuracy.** 1.55.3 can edit a 2.x card, but it leaves `field_updated_at` and
  `workflow_history` stale. 2.x uses those times to choose the latest change across branches.
- **The TASK-108 repair needs one hand rename.** `doctor --fix` refuses until the archived file's name
  matches its ID. The rename needs operator approval because the repo forbids hand edits. In a clone,
  the rename plus `doctor --fix --yes` cleared the error. Check the new ID against live branches.
- **`backlog init` can write to `CLAUDE.md`.** With `--defaults`, it added a full block to an existing
  `@AGENTS.md` pointer file. `--no-agent-instructions` prevents this.

### Rollout order

1. Merge the compatibility fixes while 1.55.3 is still installed.
2. Repair TASK-108.
3. Wait until no lane is live.
4. Upgrade the binary to 2.0.5.
5. Migrate one worktree and merge that change as its own PR.
6. Update the other worktrees from `main`.

## What to adopt

A feature qualifies only if it meets three rules:

- It is a provider-neutral verb with a Jira mapping or a stated fallback.
- Gate verdicts do not change when an adapter lacks it.
- No gate needs the `backlog` binary (decision-0002).

These are optional capabilities on the adapter. They are never port floors. The Jira mappings are
proposals and are untested.

| Verdict | Capability | Backlog.md 2.x | Jira | Fallback | Use |
|---|---|---|---|---|---|
| **First** | `board:ready` — unblocked work and what it unlocks | `task flow --json`, `task list --ready` | "is blocked by" issue links | The operator orders the lanes | Draft `pdlc:sweep` lanes from dependencies |
| **First** | `board:claim` reports the current holder | `--take-over` refusal. It also saw a claim made in another worktree. | Read the assignee before the transition | Today's merge-drift `claim` check | Catch double claims early |
| **Next** | `board:ask`, `board:answer`, `board:waiting` | `task ask`, `task answer`, `--needs-feedback` | Marked comments plus a label | `board:note` | Keep operator checkpoints and design choices on the card |
| Skip | Decision promotion | `task promote-answer`, `decision accept` | No direct match | — | Decision records already live in files |
| Skip | Workspaces, Groma, statistics, static export | Several commands | — | — | No current pdlc need |

Claim detection is weak while every session signs as `@claude`. A lane-specific assignee would let a
session tell its own claim from another session's.

**Keep the file projector.** Do not move gates to `backlog --json`. Gates may assume only `git`,
`node` and a shell. JSON schema 2 is suitable for the adapter's command side.

## Version policy (decided)

**Operator decision, 2026-12-22: Backlog.md 2.0.5 is the minimum version, released as a major.**
One supported version avoids the stale metadata above and gives the new verbs one implementation.
The cost is that existing Backlog.md hosts must migrate when they update. Versions are lockstep
(`docs/releasing.md`), so the major is praxisflux 2.0.0 for every plugin. Jira hosts see no change.

The compatibility fixes ship before the major because they also work on 1.x.

## Cards

| Card | Covers | Depends on |
|---|---|---|
| TASK-0155 | Breaks 1 to 6, the MCP unwire step, and the `--labels` doc bug. Not a major. | — |
| TASK-0156 | This repo's upgrade: TASK-108, the migration PR, and break 7 | TASK-0155 |
| TASK-0157 | praxisflux 2.0.0: the version floor, `init` flags, planted text, and downstream migration guide | TASK-0155, TASK-0156 |
| TASK-0141 (amended) | Optional adapter capabilities; this file is evidence for criterion 3 | — |
| TASK-0158 | `board:ready` and holder-aware `board:claim` | TASK-0141, TASK-0157 |
| TASK-0159 | `board:ask`, `board:answer` and `board:waiting` | TASK-0141, TASK-0157 |
