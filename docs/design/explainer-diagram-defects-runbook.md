# Explainer diagram defects — sweep runbook (2026-12-28)

**You (the session reading this) are the ORCHESTRATOR** for the tasks below. Run each
through the host project's full PDLC — spec → link → worktree → delegated implementation →
PR → merge → re-ground — merging serially, treating merge conflicts as routine. Direction
is decided; do not re-litigate it: the cards and the design system win. Plan-of-record is
the board; this file carries only ordering, doctrine, and the log.

**Status:** signed-off (operator, 2026-12-28, in chat, answering "Do you sign off this lane?": "Sign off, run it") · **done 2026-12-28**: all three tasks Done by merged PRs; gates green on main; no sweep worktree left
<!-- Only the OPERATOR flips draft → signed-off (the author never pre-fills it). An
     executing session must refuse a runbook whose status it cannot verify. -->

## Read first (in this order)

1. `lib/toolkit/praxis-design.md` — the usage rules, including the 12px minimum.
2. `docs/design/design-followups-runbook.md` — the sweep that found these defects.
3. The three cards: `backlog task view TASK-0177 --plain` to `TASK-0179`.
4. `explainer/core/diagrams/README.md` and each diagram's own `README.md`.
5. `AGENTS.md` (PDLC block, Model tiers), `docs/releasing.md`, `docs/skill-patterns.md` §8.
6. `backlog task list --exclude-status Done --plain --max-count 1000` — live state.

## State when this runbook was written (2026-12-28, main at d3620639, version 2.4.6)

- **Done already:** TASK-0165 to TASK-0169, TASK-0171 to TASK-0176.
- **In flight in other sessions (do not duplicate; expect their merges):** no card is In
  Progress. Five foreign worktrees exist (`chimney-burrowing-owl`, `cobalt-pumice`,
  `task-0157-backlog-floor-2.0.0`, `board-sync-0154`, `keen-margulis-c3cbdb`). None is
  claimed by a card in this scope. Do not touch them.
- **Paused — untouched:** none.
- **Queued (this runbook's scope):** TASK-0177, TASK-0178, TASK-0179.
- **Not in scope:** TASK-0170 (SVG marks). The operator approves each emblem; it runs alone.

## Execution lanes (dependency-ordered)

No task consumes another task's output. All three tasks share files: the explainer skill's
`version:` line, `test/explainer/diagrams.test.mjs`, `explainer/core/diagrams/_shared/` and
the explainer wiki note. So the sweep has one lane. The tasks run one after another. A task
starts only after the task before it merges.

Merge order: TASK-0178, TASK-0177, TASK-0179. Smallest change first.
Each merge is a patch release: 2.4.7, 2.4.8, 2.4.9.

**Lane A — explainer diagrams (sonnet · model `claude-sonnet-5-6`, fallback: none declared
in `.claude/model-tiers.json` — small render fixes with a visible pass condition).**
- TASK-0178: the timeline must not clip a label at either end. Spec 090.
  Area: `explainer/core/diagrams/timeline/render.mjs`.
- TASK-0177: no swimlane connector crosses the text of a box. Spec 091.
  Area: `explainer/core/diagrams/swimlanes/render.mjs`.
- TASK-0179: the data table under a bar chart follows the explainer table pattern. Spec 092.
  Area: `explainer/core/diagrams/bar/render.mjs`, `explainer/core/patterns/table/table.css`,
  `explainer/core/shell/shell.css`.

Spec numbers are the plan. Check each against `origin/main` and every remote branch at
claim time; take the next free number on collision.

Tiers and model IDs come from `.claude/model-tiers.json`; `node pdlc/scripts/tiers.mjs
--root . --check` exited 0 on 2026-12-28.

**Dispatch mechanism for this session:** this session's agent registry does not list
`sonnet-implementer`. Dispatch uses the general-purpose agent with the dispatch-call `model`
parameter set to the sonnet tier. That mechanism served `claude-sonnet-5-6` for every
dispatch of TASK-0171 to TASK-0175 in this session. A session started inside the repo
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
- A connector route that cannot avoid a box label without a change to the diagram layout.
  Stop and report; do not redesign the swimlanes layout.
- A text pair that cannot reach 4.5:1 with a suite token. Do not invent a colour.
- Tier escalations; lane amendments (amend this file, note why, tell the operator).

## Done means

TASK-0177 to TASK-0179 are Done on the board, each through its own merged PR. Each card
still carries its Spec marker. Each task's spec directory holds `spec.md`, `plan.md`,
`tasks.md`. All gates above are green on main. The wiki is fresh. `git worktree list` shows
no `task-0177` to `task-0179` worktree. This file's log is complete and its status is `done`.

## Execution log

| date | task | PR | merge | tokens/cost (best-effort) | notes |
|------|------|----|-------|---------------------------|-------|
| 2026-12-28 | TASK-0178 | #186 | merged 58def267, release v2.4.7 | 1 sonnet dispatch, ~123k tokens | spec 090; cause was a doubled end pad (936px diagram in an 826px column), not a measure error; now 800px |
| 2026-12-28 | TASK-0177 | #187 | merged 8a80b100, release v2.4.8 | 1 sonnet dispatch, ~132k tokens | spec 091; 7 of 7 proof connectors crossed a label before, 0 after; open: column headers are measured and never drawn, rerouted connectors can overlap in a shared gap |
| 2026-12-28 | TASK-0179 | #188 | merged 490ccb31, release v2.4.9 | 1 sonnet dispatch, ~140k tokens | spec 092; bar table wrapped in .ex-table; no build change needed |
