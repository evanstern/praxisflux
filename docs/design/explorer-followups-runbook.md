# Explorer follow-ups — sweep runbook (2026-12-24)

**You (the session reading this) are the ORCHESTRATOR** for the tasks below. Run each
through the host project's full PDLC — spec → link → worktree → delegated implementation →
PR → merge → re-ground — merging serially, treating merge conflicts as routine. Direction
is decided; do not re-litigate it: the two board cards win. Plan-of-record is the board;
this file carries only ordering, doctrine, and the log.

**Status:** done (2026-12-24) · was signed-off · operator sign-off on lanes: 2026-12-24 (operator, in chat: "Sign off, run it" — covers both merges once CI is green, the TASK-0164 criterion 4 rewording, and dispatch by model parameter)
<!-- Only the OPERATOR flips draft → signed-off (the author never pre-fills it). An
     executing session must refuse a runbook whose status it cannot verify. -->

## Read first (in this order)

1. The two cards: `backlog task view TASK-0163 --plain`, `backlog task view TASK-0164 --plain`.
   Both came from the first real architecture-explorer run on this repo (2026-12-24) and
   from TASK-0162's implementer report.
2. `AGENTS.md` (PDLC block, Model tiers), `docs/releasing.md`, `docs/corpus-spec.md`.
3. `backlog task list --exclude-status Done --plain --max-count 1000` — live state.
4. The task you are about to execute.

## State when this runbook was written (2026-12-24, main at 8b44f522)

- **Done already:** TASK-0161 (architecture-explorer adopted, 1.6.0), TASK-0162 (doc
  claims corrected, 1.6.1).
- **In flight in other sessions (do not duplicate; expect their merges):** none observed
  on the board (no card In Progress). Remote branches from older work exist
  (`task-0156-backlog-2-upgrade` and others); none is claimed by a card in this scope.
- **Paused — untouched:** none.
- **Queued (this runbook's scope):** TASK-0163, then TASK-0164.

## Execution lanes (dependency-ordered)

Both tasks raise the marketplace version, so both rewrite every `plugin.json`, the planted
stamp in `AGENTS.md`, and `docs/wiki/CAPSULES.md`. Parallel branches would conflict on all
of those. One lane, fully serial: the second worktree is cut only after the first merge.

**Lane 1 — serial:**
- **TASK-0163 (sonnet · model `claude-sonnet-5-6`, fallback: none declared in
  `.claude/model-tiers.json` — prose edits to two reference files against a written
  spec; no open judgment call)** — architect guide gains non-cloud boundary kinds;
  data contract states what `boundaries[].contains` holds. Version 1.6.1 → 1.6.2.
- **TASK-0164 (sonnet · model `claude-sonnet-5-6`, fallback: none declared — a
  reproduce-then-fix bug with the expected behaviour written in the spec)** —
  `grounding-wiki/gates` `plan` stops crashing on uncommitted pinned sources;
  `wiki-update` SKILL.md describes its review step in blob-pin terms. Cut after
  TASK-0163 merges. Version 1.6.2 → 1.6.3.

Tiers and model IDs come from `.claude/model-tiers.json`; `node pdlc/scripts/tiers.mjs
--root . --check` exited 0 on 2026-12-24 (all three definitions `unchanged`).

**Dispatch mechanism for this session:** the session that authored this runbook started
outside this repo, so its agent registry does not list `sonnet-implementer`. Dispatch
uses the general-purpose agent with the dispatch-call `model` parameter set to the
sonnet tier. That mechanism served `claude-sonnet-5-6` for TASK-0161 and TASK-0162 in
this same session (verified from the transcripts). A session started inside the repo
dispatches to `sonnet-implementer` by name instead. Either way: verify the served model
from the transcript and write the `Dispatch:` line on the card.

## Per-PR gates this project enforces

- **Merge-drift gate: absent** (`scripts/check-merge-drift.mjs` does not exist). Raw
  `git fetch origin && git pull --ff-only` at root stands.
- `node --test` — 0 failures.
- `node scripts/check-docs.mjs` — README and AGENTS.md in sync with the repo.
- `node scripts/sync-version.mjs --check` — every version equal.
- `node scripts/check-version-bump.mjs` — plugin-file changes carry a version bump.
- `node grounding-wiki/gates/cli.mjs freshness . docs/wiki` — every note fresh. Notes
  whose sources the task touched are re-verified, then re-pinned, in the same PR.
- `node grounding-wiki/scripts/capsules.mjs . docs/wiki` — regenerate `CAPSULES.md`
  when any note's `description:` changed.
- `node spec-bridge/gates/cli.mjs check .` — no card ahead of its spec artifacts.
- `node lib/board-mirror.mjs --check --root .` — mirror matches (`--write` on drift).
- `node grounding-wiki/scripts/migrate-pins.mjs --check .` — exit 0 selects squash-merge.
- The pre-commit hook runs the suite; never `--no-verify`.
- Commit subjects start `TASK-<n>:`. PR bodies end with the Claude Code trailer.

## Per-task artifacts required before PR

- [ ] `specs/079-explorer-boundary-kinds/` (TASK-0163) and
      `specs/080-wiki-update-blob-pins/` (TASK-0164) each carry a real `spec.md`,
      `plan.md` and `tasks.md`, committed on the task branch. Check the number against
      `origin/main` at claim time; renumber on collision.
- [ ] The card carries its Spec marker from the claim commit, and phase ACs are seeded
      from `tasks.md` before implementation dispatch.
- [ ] The card carries one `Dispatch: tier=<tier> pinned=<id> served=<id>` line per dispatch.
- [ ] Advisor lines: none expected. The session model equals the advisor model
      (`claude-fable-5-2`), so `sweep-lanes` and `sweep-conflict` are no-ops.
- **Escape lines (operator-signed only):** none.
- **TASK-0164 criterion 4 needs a ruling before its spec is written** — see Operator
  checkpoints.

## Concurrency & conflict doctrine

- **Hotspots:** every `*/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`,
  the `pdlc:grounding BEGIN v<version>` stamp in `AGENTS.md`, `docs/wiki/CAPSULES.md`,
  `docs/wiki/INDEX.md`, `.board/links.json`.
- **Pin format:** blob pins throughout (`migrate-pins.mjs --check` exit 0). Every branch
  rebases; every PR squash-merges.
- After every history move, re-run all gates and the freshness probe.
- **Claim before work:** the first commit of a task claims it (card → In Progress, spec
  stub, Spec marker) on the task branch cut from `origin/main`; push at once; never
  force-push a claim.
- If another session's PR lands on main between the two tasks, TASK-0164 is cut from
  the new tip and takes the next free version.
- Verify a PR is merged (`gh api … --jq .merged`) before deleting its branch/worktree.

## Operator checkpoints (do not proceed silently)

- **TASK-0164 criterion 4.** The card says the comment in `test/install-path.test.mjs`
  must stop mentioning a `lib` symlink. On reading it, that comment is accurate history:
  it explains that TASK-0147 replaced the symlink and why the test exists. Proposed
  ruling: reword the criterion to "the comment is confirmed accurate; no change", via
  the `backlog` CLI at claim time. Resolved by the operator's sign-off answer.
- Each merge publishes a public release (v1.6.2, then v1.6.3). Sign-off on this runbook
  covers both merges once their CI is green.
- Tier escalations; lane amendments (amend this file, note why, tell the operator).

## Done means

TASK-0163 and TASK-0164 are Done on the board, each through its own merged PR. Each card
still carries its Spec marker. `specs/079-*` and `specs/080-*` each hold `spec.md`,
`plan.md`, `tasks.md`. All gates above are green on main. The wiki is fresh. `git worktree
list` shows no `task-0163` or `task-0164` worktree. This file's log is complete and its
status is `done`.

## Execution log

| date | task | PR | merge | tokens/cost (best-effort) | notes |
|------|------|----|-------|---------------------------|-------|
| 2026-12-24 | TASK-0163 | #172 | 279ec896 | implementer ~123k tokens, 12 tool uses | spec 079; phases 1-2 in one dispatch (grouped: small prose task); served claude-sonnet-5-6; implementer made 2 unscheduled advisor consults; release v1.6.2 |
| 2026-12-24 | TASK-0164 | #173 | 061394e3 | implementer ~131k tokens, 17 tool uses | spec 080; phases 1-4 in one dispatch (grouped: small fix); served claude-sonnet-5-6; failing test and fix share a commit (pre-commit rejects red); release v1.6.3 |
