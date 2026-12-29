# Swimlanes follow-ups — sweep runbook (2026-12-28)

**You (the session reading this) are the ORCHESTRATOR** for the tasks below. Run each
through the host project's full PDLC — spec → link → worktree → delegated implementation →
PR → merge → re-ground — merging serially, treating merge conflicts as routine. Direction
is decided; do not re-litigate it: the cards and the design system win. Plan-of-record is
the board; this file carries only ordering, doctrine, and the log.

**Status:** signed-off (operator, 2026-12-28, in chat, answering "Do you sign off this lane?": "Sign off, run it") · **done 2026-12-28**: both tasks Done by merged PRs; gates green on main; no sweep worktree left
<!-- Only the OPERATOR flips draft → signed-off (the author never pre-fills it). An
     executing session must refuse a runbook whose status it cannot verify. -->

## Read first (in this order)

1. `lib/toolkit/praxis-design.md` — the usage rules, including the 12px minimum.
2. `docs/design/explainer-diagram-defects-runbook.md` — the sweep that found these defects.
3. The two cards: `backlog task view TASK-0180 --plain` and `TASK-0181`.
4. `explainer/core/diagrams/README.md` and `explainer/core/diagrams/swimlanes/README.md`.
5. `AGENTS.md` (PDLC block, Model tiers), `docs/releasing.md`, `docs/skill-patterns.md` §8.
6. `backlog task list --exclude-status Done --plain --max-count 1000` — live state.

## State when this runbook was written (2026-12-28, main at 44f55fab, version 2.4.9)

- **Done already:** TASK-0165 to TASK-0169, TASK-0171 to TASK-0179.
- **In flight in other sessions (do not duplicate; expect their merges):** no card is In
  Progress. Five foreign worktrees exist (`chimney-burrowing-owl`, `cobalt-pumice`,
  `task-0157-backlog-floor-2.0.0`, `board-sync-0154`, `keen-margulis-c3cbdb`). None is
  claimed by a card in this scope. Do not touch them.
- **Paused — untouched:** none.
- **Queued (this runbook's scope):** TASK-0180, TASK-0181.
- **Not in scope:** TASK-0170 (SVG marks). The operator approves each emblem; it runs alone.

## Execution lanes (dependency-ordered)

Both tasks edit `explainer/core/diagrams/swimlanes/render.mjs`, the swimlanes tests in
`test/explainer/diagrams.test.mjs` and the explainer skill's `version:` line. So the sweep
has one lane. TASK-0181 starts only after TASK-0180 merges.

Merge order: TASK-0180, TASK-0181. Smallest change first.
Each merge is a patch release: 2.4.10, 2.4.11.

**Lane A — swimlanes (sonnet · model `claude-sonnet-5-6`, fallback: none declared in
`.claude/model-tiers.json` — render fixes with a visible pass condition).**
- TASK-0180: draw each column label over its column. Spec 093.
- TASK-0181: give each rerouted connector in a shared gap its own track. Spec 094.

Spec numbers are the plan. Check each against `origin/main` and every remote branch at
claim time; take the next free number on collision.

Tiers and model IDs come from `.claude/model-tiers.json`; `node pdlc/scripts/tiers.mjs
--root . --check` exited 0 on 2026-12-28.

**Dispatch mechanism for this session:** this session's agent registry does not list
`sonnet-implementer`. Dispatch uses the general-purpose agent with the dispatch-call `model`
parameter set to the sonnet tier. That mechanism served `claude-sonnet-5-6` for every
dispatch of TASK-0177 to TASK-0179 in this session. A session started inside the repo
dispatches to `sonnet-implementer` by name instead. Either way: verify the served model from
each dispatch's transcript, and write the `Dispatch:` line on the card.

One fresh implementer per `tasks.md` phase. Tell each implementer not to consult the advisor
except at `implementer-stuck`. Edit a card only when no implementer is active in its
worktree.

## Per-PR gates this project enforces

- **Merge-drift gate: absent** (`scripts/check-merge-drift.mjs` does not exist). Raw
  `git fetch origin && git pull --ff-only` at root stands.
- `node --test` — 0 failures.
- `node scripts/check-docs.mjs` — README and AGENTS.md in sync with the repo.
- `node scripts/sync-version.mjs --check` — every version equal.
- `node scripts/check-version-bump.mjs` — plugin-file changes carry a version bump.
- `node scripts/sync-shared.mjs --check` — stamped regions match `lib/html/base.html`.
- `node grounding-wiki/gates/cli.mjs freshness . docs/wiki` — every note fresh. Notes
  whose sources the task touched are re-verified, then re-pinned, in the same PR.
- `node grounding-wiki/scripts/capsules.mjs . docs/wiki` — regenerate `CAPSULES.md`
  when any note's `description:` changed.
- `node spec-bridge/gates/cli.mjs check .` — no card ahead of its spec artifacts.
- `node lib/board-mirror.mjs --check --root .` — mirror matches (`--write` on drift).
- `node grounding-wiki/scripts/migrate-pins.mjs --check .` — exit 0 selects squash-merge.
- The pre-commit hook runs the suite; never `--no-verify`.
- Commit subjects start `TASK-<n>:`. PR bodies end with the Claude Code trailer.
- **CI on the final commit.** Wait for `gh pr checks` to report success on the PR's last
  commit before merging. "No checks reported" is not success.

**Design gates for this sweep (each task, before its PR):**

- [ ] A page built from the diagram's own `example.json` loads in Chromium in light and in
      dark with no console error and no request to an external host.
- [ ] No text is under 12px. Every text pair reaches 4.5:1 in both modes.
- [ ] The page is checked at 1280px and at 375px wide.
- [ ] The orchestrator views a before and an after screenshot of the defect.

Playwright: `/Users/evanstern/praxisflux-explorer/work/pw/node_modules/@playwright/test`,
required by absolute path. Do not install it into the repo.

## Per-task artifacts required before PR

- [ ] Each task's `specs/NNN-*` carries a real `spec.md`, `plan.md` and `tasks.md`,
      committed on the task branch.
- [ ] The card carries its Spec marker from the claim commit, and phase ACs are seeded
      from `tasks.md` before implementation dispatch.
- [ ] The card carries one `Dispatch: tier=<tier> pinned=<id> served=<id>` line per dispatch.
- [ ] Advisor lines: none expected. The session model equals the advisor model
      (`claude-fable-5-2`), so `sweep-lanes` and `sweep-conflict` are no-ops. Log any
      implementer consult as `phase=unscheduled-<reason>`.
- **Escape lines (operator-signed only):** none.

## Concurrency & conflict doctrine

- **Hotspots:** every `*/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, the
  `pdlc:grounding BEGIN v<version>` stamp in `AGENTS.md`, `docs/wiki/CAPSULES.md`,
  `docs/wiki/INDEX.md`, `docs/wiki/build-and-release.md` (8000-character budget),
  `.board/links.json`, the explainer skill's `version:` line and the explainer wiki note.
- **Version.** The task sets its version as its last commit, just before its PR.
- **Pin format:** blob pins throughout (`migrate-pins.mjs --check` exit 0). Every PR
  squash-merges.
- After every history move, re-run all gates and the freshness probe.
- **Claim before work:** the first commit of a task claims it (card → In Progress, spec
  stub, Spec marker) on the task branch cut from `origin/main`; push at once; never
  force-push a claim.
- No task edits `lib/html/base.html` or a stamped region. A task that needs a suite change
  stops and reports.
- Verify a PR is merged (`gh api … --jq .merged`) before deleting its branch/worktree.

## Operator checkpoints (do not proceed silently)

- **Merges publish.** Each merge publishes a public patch release. Recorded merge rule
  (operator, 2026-12-28): "Merge when green". The orchestrator merges each PR once CI passes on
  its final commit and it has viewed the before and after screenshots. It reports each merge.
- TASK-0181: separate tracks that do not fit in the 16px row gap or the 20px column gap.
  Stop and report; do not change the box sizes or the grid without the operator's word.
- TASK-0180: a header that changes the view box height. Report it in the PR; the header
  band is already reserved, so no change is expected.
- A text pair that cannot reach 4.5:1 with a suite token. Do not invent a colour.
- Tier escalations; lane amendments (amend this file, note why, tell the operator).

## Done means

TASK-0180 and TASK-0181 are Done on the board, each through its own merged PR. Each card
still carries its Spec marker. Each task's spec directory holds `spec.md`, `plan.md`,
`tasks.md`. All gates above are green on main. The wiki is fresh. `git worktree list` shows
no `task-0180` or `task-0181` worktree. This file's log is complete and its status is `done`.

## Execution log

| date | task | PR | merge | tokens/cost (best-effort) | notes |
|------|------|----|-------|---------------------------|-------|
| 2026-12-28 | TASK-0180 | #189 | merged 4c1f977e, release v2.4.10 | 1 sonnet dispatch, ~110k tokens | spec 093; headers drawn in the reserved band, view box unchanged; implementer consulted the advisor once before editing (logged on the card) |
| 2026-12-28 | TASK-0181 | #190 | merged eb42817f, release v2.4.11 | 1 sonnet dispatch, ~118k tokens | spec 094; 7 overlapping segment pairs before, 0 after; open: two straight connectors on one line still overlap |
