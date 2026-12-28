# Design adoption follow-ups — sweep runbook (2026-12-28)

**You (the session reading this) are the ORCHESTRATOR** for the tasks below. Run each
through the host project's full PDLC — spec → link → worktree → delegated implementation →
PR → merge → re-ground — merging serially, treating merge conflicts as routine. Direction
is decided; do not re-litigate it: the cards and the design system win. Plan-of-record is
the board; this file carries only ordering, doctrine, and the log.

**Status:** signed-off (operator, 2026-12-28, in chat, answering "Do you sign off the lanes in the design follow-ups runbook?": "Sign off, run it") · **done 2026-12-28**: all five tasks Done by merged PRs; gates green on main at f961919d; no sweep worktree left
<!-- Only the OPERATOR flips draft → signed-off (the author never pre-fills it). An
     executing session must refuse a runbook whose status it cannot verify. -->

## Read first (in this order)

1. `lib/toolkit/praxis-design.md` — the usage rules, including the 12px minimum.
2. `docs/design/design-adoption-runbook.md` — the sweep that found these defects.
3. The five cards: `backlog task view TASK-0171 --plain` to `TASK-0175`.
4. `AGENTS.md` (PDLC block, Model tiers), `docs/releasing.md`, `docs/skill-patterns.md` §8.
5. `backlog task list --exclude-status Done --plain --max-count 1000` — live state.

## State when this runbook was written (2026-12-28, main at 0d8b1b08, version 2.4.1)

- **Done already:** TASK-0165 to TASK-0169 (design system and its adoption), TASK-0176.
- **In flight in other sessions (do not duplicate; expect their merges):** no card is In
  Progress. Five foreign worktrees exist (`chimney-burrowing-owl`, `cobalt-pumice`,
  `task-0157-backlog-floor-2.0.0`, `board-sync-0154`, `keen-margulis-c3cbdb`). None is
  claimed by a card in this scope. Do not touch them.
- **Paused — untouched:** none.
- **Queued (this runbook's scope):** TASK-0171, TASK-0172, TASK-0173, TASK-0174, TASK-0175.
- **Not in scope:** TASK-0170 (SVG marks). The operator approves each emblem; it runs alone.

## Execution lanes (dependency-ordered)

No task consumes another task's output. Two pairs share files, so each pair is one lane and
runs in order. All five raise the marketplace version, so all five rewrite the version
hotspots listed below. Develop the lanes in parallel; merge one PR at a time.

Merge order: TASK-0171, TASK-0174, TASK-0172, TASK-0173, TASK-0175. Smallest change first.
Each merge is a patch release: 2.4.2, 2.4.3, 2.4.4, 2.4.5, 2.4.6.

**Lane A — explainer: TASK-0171, then TASK-0172 (sonnet · model `claude-sonnet-5-6`,
fallback: none declared in `.claude/model-tiers.json` — small render fixes with a visible
pass condition).** Both tasks edit `explainer/core/diagrams/`. TASK-0172 starts only after
TASK-0171 merges.
- TASK-0171: the "i" badge must not cover a sequence label. Spec 085.
- TASK-0172: ladder diagram size, code block first-line offset, bare `<` in `x-example`.
  Spec 087.

**Lane B — architecture-explorer: TASK-0174, then TASK-0173 (sonnet · model
`claude-sonnet-5-6`, fallback: none declared — reference-file edits; the spec settles the
method).** Both tasks edit `architecture-explorer/skills/architecture-explorer/references/`
and raise the skill's own `version:`. TASK-0173 starts only after TASK-0174 merges.
- TASK-0174: the rule for images made for the old blue theme. Spec 086.
- TASK-0173: diagram text at 12px or more. Spec 088.

**Lane C — codebase-to-course: TASK-0175 (sonnet · model `claude-sonnet-5-6`, fallback:
none declared — a mechanical migration against a written rule).** Edits
`codebase-to-course/skills/codebase-to-course/references/`, `codebase-to-course/gates/`,
`docs/course/` and `docs/courses/`. Spec 089. Merges last; it is the largest diff.

Spec numbers are the plan. Check each against `origin/main` and every remote branch at
claim time; take the next free number on collision.

Tiers and model IDs come from `.claude/model-tiers.json`; `node pdlc/scripts/tiers.mjs
--root . --check` exited 0 on 2026-12-28.

**Dispatch mechanism for this session:** this session's agent registry does not list
`sonnet-implementer`. Dispatch uses the general-purpose agent with the dispatch-call `model`
parameter set to the sonnet tier. That mechanism served `claude-sonnet-5-6` for every
dispatch of TASK-0167 to TASK-0169 in this session. A session started inside the repo
dispatches to `sonnet-implementer` by name instead. Either way: verify the served model from
the first dispatch's transcript before launching the other lanes, and write the `Dispatch:`
line on the card.

One fresh implementer per `tasks.md` phase. Tell each implementer not to consult the advisor
except at `implementer-stuck`.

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

**Design gates for this sweep (each task that changes a rendered page, before its PR):**

- [ ] A page built from the plugin's own fixture loads in Chromium in light and in dark
      with no console error and no request to an external host.
- [ ] No text is under 12px. Every text pair reaches 4.5:1 in both modes.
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
      (`claude-fable-5-2`), so `sweep-lanes` and `sweep-conflict` are no-ops.
- **Escape lines (operator-signed only):** none.

## Concurrency & conflict doctrine

- **Hotspots:** every `*/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, the
  `pdlc:grounding BEGIN v<version>` stamp in `AGENTS.md`, `docs/wiki/CAPSULES.md`,
  `docs/wiki/INDEX.md`, `docs/wiki/build-and-release.md` (8000-character budget),
  `.board/links.json`, and the wiki notes for the explainer, the explorer and the course.
- **Version.** A lane sets its version only when its turn to merge comes. Until then it
  carries the bump as its last commit, so a reconcile can drop and redo it.
- **Pin format:** blob pins throughout (`migrate-pins.mjs --check` exit 0). Every PR
  squash-merges.
- After every history move, re-run all gates and the freshness probe.
- **Claim before work:** the first commit of a task claims it (card → In Progress, spec
  stub, Spec marker) on the task branch cut from `origin/main`; push at once; never
  force-push a claim.
- No lane edits `lib/html/base.html` or a stamped region. A lane that needs a suite change
  stops and reports.
- Verify a PR is merged (`gh api … --jq .merged`) before deleting its branch/worktree.

## Operator checkpoints (do not proceed silently)

- **Built courses in the repo (TASK-0175).** The design adoption runbook ruled: leave
  `docs/course/` and `docs/courses/TASK-*/` as built. TASK-0175 criterion 2 reverses that
  ruling: it migrates all 19 built courses (44 files load Google Fonts). The operator
  confirms the scope at sign-off. Recorded answer (operator, 2026-12-28): "Migrate all".
- **Method for the 12px floor (TASK-0173).** Proposed: the stage never scales a diagram
  below the factor that keeps the smallest label at 12px; a larger diagram scrolls or pans.
  Recorded answer (operator, 2026-12-28): "Minimum scale, then pan".
- **Merges publish.** Each merge publishes a public patch release. Recorded merge rule
  (operator, 2026-12-28): "Merge when green". The orchestrator merges each PR once CI passes on
  its final commit and it has viewed the before and after screenshots. It reports each merge.
- A text pair that cannot reach 4.5:1 with a suite token. Do not invent a colour.
- Tier escalations; lane amendments (amend this file, note why, tell the operator).

## Done means

TASK-0171 to TASK-0175 are Done on the board, each through its own merged PR. Each card
still carries its Spec marker. Each task's spec directory holds `spec.md`, `plan.md`,
`tasks.md`. All gates above are green on main. The wiki is fresh. `git worktree list` shows
no `task-0171` to `task-0175` worktree. This file's log is complete and its status is `done`.

## Execution log

| date | task | PR | merge | tokens/cost (best-effort) | notes |
|------|------|----|-------|---------------------------|-------|
| 2026-12-28 | TASK-0171 | #181 | merged d64b9c26, release v2.4.2 | 1 sonnet dispatch, ~191k tokens | spec 085; 3 badge overlaps before, 0 after; implementer consulted the advisor once (logged on the card) |
| 2026-12-28 | TASK-0174 | #182 | merged 4a1fc54e, release v2.4.3 | 1 sonnet dispatch plus one follow-up, ~120k tokens | spec 086; R1 and R3 clarified after the implementer found a gap |
| 2026-12-28 | TASK-0172 | #183 | merged bb7f9332, release v2.4.4 | 1 sonnet dispatch, ~182k tokens | spec 087; all three defects reproduced; open: swimlane edge crosses a label, timeline clips its last label, bar chart data table is unstyled |
| 2026-12-28 | TASK-0173 | #184 | merged 88c81652, release v2.4.5 | 2 sonnet dispatches, ~282k tokens | spec 088; minimum scale then pan; both implementers consulted the advisor once (logged) |
| 2026-12-28 | TASK-0175 | #185 | merged f961919d, release v2.4.6 | 2 sonnet dispatches, ~310k tokens | spec 089; 22 courses, not 19; phase 4 done by the orchestrator as release plumbing; module numerals now solid accent |
