# Wiki freshness under parallel lanes — sweep runbook (2026-11-29)

**You (the session reading this) are the ORCHESTRATOR** for the task below. Run it
through the full PDLC: spec → link → worktree → delegated implementation → PR → merge →
re-ground. Direction is decided; do not re-litigate it. The direction source is
the-stacks `decision-0041` (D29, commits `d031b595` and `06991c58`) and Paperclip INF-80.
The board is the plan of record. This file carries only ordering, doctrine, and the log.

**Status:** done · operator sign-off on lanes: 2026-11-29 (Evan, in chat: "Signed off, go")

## Read first (in this order)

1. `backlog task view TASK-0148 --plain`: the problem, the D29 origin, and 8 ACs.
2. `grounding-wiki/gates/repin-window.mjs` and `grounding-wiki/gates/freshness.mjs`.
3. `scripts/run-gates.mjs`, `action.yml`, `docs/consuming-gates.md`, `docs/releasing.md`.
4. `backlog task list --plain`.

## State when this runbook was written (2026-11-29T06:45Z)

- **Done already:** TASK-0148 carded (`16e5dbe`).
- **In flight in other sessions:** TASK-0134 (AGENTS.md planting) on
  `task-0134-agents-md`. Its diff touches none of this task's files.
- **Paused — untouched:** none.
- **Queued:** TASK-0148.

## Execution lanes

**Lane 1 — start immediately:**
- **TASK-0148 (sonnet · model `cc/claude-sonnet-5[1m]`, no fallback declared).** The
  judgment calls are settled by D29 and the card's ACs, so the task runs at
  `defaultTier`. The CLI-flag shape for `scope`/`mode` is the only design choice. The
  spec settles it before dispatch. Scope: diff-scoped `scope: pr`, `mode: report`, the
  fan-out warn, the `pdlc:sweep` re-ground step, tests, docs, and a release.

**Amendment 2026-11-29 (tier escalation, operator checkpoint).** The runbook pins sonnet, but no
sonnet path works from this orchestrator session. `sonnet-implementer` is not registered, because the
session is rooted in infinitynode.media. The `sonnet` alias resolves to `claude-sonnet-5-5`, which
9router rejects with a 404. Headless `claude -p` was blocked. Evan approved escalation in chat: "YOu can
run it here as Opus 5.5". Every TASK-0148 phase therefore dispatches at `cc/claude-opus-5-5` (the
session model, inherited).

## Per-PR gates this project enforces

- **Merge-drift gate: absent.** The raw git commands stand.
- `node --test` passes (the pre-commit hook runs it).
- The pre-push hook runs `scripts/check-docs.mjs` plus the wiki freshness gate.
- Released surface is touched (`grounding-wiki/`, `scripts/`, `action.yml`,
  `pdlc/skills/sweep/SKILL.md`). The PR bumps the marketplace version and the edited
  skill's `version:` per `docs/releasing.md`. CI enforces the bump. The `action.yml` npx
  pin follows `scripts/sync-version.mjs`.
- Re-ground: run `/grounding-wiki:wiki-update` before the PR for any note whose sources
  this branch touches.

## Per-task artifacts required before PR

- [ ] `specs/075-wiki-freshness-pr-scope/` carries a real `spec.md`, `plan.md` and
      `tasks.md`, committed on the task branch.
- [ ] The card carries its Spec marker from the claim commit, and phase ACs are seeded
      from tasks.md before dispatch.
- **Escape lines (operator-signed only):** none.
- **Host addition:** the release tag exists after merge. The-stacks TASK-0370 depends
  on it.

## Concurrency & conflict doctrine

- **Hotspots:** `pdlc/skills/sweep/SKILL.md` (TASK-105 and TASK-96 also target it; neither
  is in flight), `action.yml`, `scripts/run-gates.mjs`.
- This branch carries wiki pins. It merges `origin/main` in, never rebases. Its PR lands
  as a merge commit.
- Re-pin honestly: classify each stale pin as RE-PIN-ONLY or NEEDS-REVIEW against the
  diff it covers.
- Re-run the gates and the freshness probe after every history move.
- Claim before work. Push the claim immediately. Never force-push.
- Verify the merge with `gh api … --jq .merged` before deleting the branch or worktree.

## Operator checkpoints

- Escalating above sonnet.
- Any softening of D29's contract: inside blocks, outside is a notice, fail closed.

## Done means

- TASK-0148 is Done via its own merged PR.
- `specs/075-*` holds spec, plan and tasks.
- CI is green on main.
- The release tag is published.
- The wiki is fresh.
- No `.worktrees/task-0148` remains.
- This log is complete and the status reads done.

## Execution log

| date | task | PR | merge | tokens/cost (best-effort) | notes |
|------|------|----|-------|---------------------------|-------|
| 2026-11-29 | TASK-0148 | [#161](https://github.com/evanstern/praxisflux/pull/161) | 1e28199 (merge commit) | subagents: ~74k + ~72k + ~56k + ~107k tokens (phases 1-4) | phases 1-4 done, served cc/claude-opus-5-5 (operator-approved escalation). CI first failed on the missing dispatch records; fixed in 63e62a8. Released v1.1.0 (tag plus npm @praxisflux/gates@1.1.0). Wiki 46/46 fresh on main. |
