# Design system adoption — sweep runbook (2026-12-25)

**You (the session reading this) are the ORCHESTRATOR** for the tasks below. Run each
through the host project's full PDLC — spec → link → worktree → delegated implementation →
PR → merge → re-ground — merging serially, treating merge conflicts as routine. Direction
is decided; do not re-litigate it: the decision record and spec 081 win. Plan-of-record is
the board; this file carries only ordering, doctrine, and the log.

**Status:** signed-off (operator, 2026-12-25, in chat, answering "Do you sign off the lanes in the design adoption runbook?": "Sign off, run it") · **done 2026-12-25**: all three tasks Done by merged PRs; gates green on main at a9f5439d; no sweep worktree left
<!-- Only the OPERATOR flips draft → signed-off (the author never pre-fills it). An
     executing session must refuse a runbook whose status it cannot verify. -->

## Read first (in this order)

1. `docs/decisions/task-0165-praxis-design-system.md` — the chosen direction, the rejected
   ones, and the constraints C1–C7.
2. `specs/081-praxis-design-system/spec.md` — decisions D1–D6 and the token schema (R2).
3. `lib/toolkit/praxis-design.md` — the usage rules. `lib/html/base.html` — the suite
   tokens, the mark and the stamp line.
4. `docs/design/praxis-design-system/round-2/d-hybrid.html`, Ground switch on "Neutral
   grey" — the visual source of truth, one section per plugin surface.
5. The three cards: `backlog task view TASK-0167 --plain`, `TASK-0168`, `TASK-0169`.
6. `AGENTS.md` (PDLC block, Model tiers), `docs/releasing.md`, `docs/skill-patterns.md` §8.
7. `backlog task list --exclude-status Done --plain --max-count 1000` — live state.

## State when this runbook was written (2026-12-25, main at 6f04199c)

- **Done already:** TASK-0165 (design system foundation, 2.1.0, PR 175), TASK-0166 (logo
  spike, PR 176).
- **In flight in other sessions (do not duplicate; expect their merges):** no card is In
  Progress. Four foreign worktrees exist (`chimney-burrowing-owl`, `cobalt-pumice`,
  `task-0157-backlog-floor-2.0.0`, `board-sync-0154`). None is claimed by a card in this
  scope. Do not touch them.
- **Paused — untouched:** none.
- **Queued (this runbook's scope):** TASK-0167, TASK-0168, TASK-0169.
- **Not in scope:** TASK-0170 (SVG marks). The operator approves each emblem; it runs alone.

## Execution lanes (dependency-ordered)

The three tasks change different plugins. Their own files do not overlap. All three raise
the marketplace version, so all three rewrite the version hotspots listed below. Develop
in parallel; merge one at a time. After each merge, the next branch rebases onto the new
main, takes the next version, and re-runs every gate.

Merge order is smallest change first.

**Lane A — TASK-0167, explainer (sonnet · model `claude-sonnet-5-6`, fallback: none
declared in `.claude/model-tiers.json` — a value mapping against a written token table; no
open judgment call).** `explainer/core/brand/neutral.css` takes suite values for every
`--ex-*` token. `core/shell/shell.css` takes the suite type stacks. The shell gains the mark
and the stamp line. Spec 082. Version 2.1.0 → 2.2.0. Merges first.

**Lane B — TASK-0168, architecture-explorer (sonnet · model `claude-sonnet-5-6`, fallback:
none declared — reference-file edits against the decision record; the builder agent, not
this task, writes site CSS).** `references/themes.md` Neutral theme becomes the suite
palette, light and dark. `references/site-spec.md` gains the dark-mode contract, the lit and
selected rules, and the dotted grid. `references/images.md` and `drawio-export.md` follow the
new palette. The site gate accepts a dark mode. Spec 083. Merges second, as 2.3.0.

**Lane C — TASK-0169, codebase-to-course (sonnet · model `claude-sonnet-5-6`, fallback:
none declared — the largest change, 1,500 lines of CSS, but D3 settles every judgment
call).** `references/_base.html` drops Google Fonts. `references/styles.css` maps `--color-*`
to suite values and takes the suite stacks. `references/design-system.md` and `SKILL.md`
replace the warm-palette rule. `gates/course.mjs` allows no external host. Spec 084. Merges
last, as 2.4.0.

A lane that is ready before its turn waits. It rebases only when its turn comes.

Tiers and model IDs come from `.claude/model-tiers.json`; `node pdlc/scripts/tiers.mjs
--root . --check` exited 0 on 2026-12-25.

**Dispatch mechanism for this session:** this session started outside the repo, so its
agent registry does not list `sonnet-implementer`. Dispatch uses the general-purpose agent
with the dispatch-call `model` parameter set to the sonnet tier. That mechanism served
`claude-sonnet-5-6` for every dispatch of TASK-0161 to TASK-0165 in this session (verified
from the transcripts). A session started inside the repo dispatches to `sonnet-implementer`
by name instead. Either way: verify the served model from the first dispatch's transcript
before launching the other lanes, and write the `Dispatch:` line on the card.

One fresh implementer per `tasks.md` phase. Tell each implementer not to consult the advisor
except at `implementer-stuck`.

## Per-PR gates this project enforces

- **Merge-drift gate: absent** (`scripts/check-merge-drift.mjs` does not exist). Raw
  `git fetch origin && git pull --ff-only` at root stands.
- `node --test` — 0 failures. `test/design-tokens.test.mjs` guards the suite pairs.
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

**Design gates for this sweep (each task, before its PR):**

- [ ] A page built from the plugin's own fixture or template loads in Chromium in light and
      in dark with one request and no console error.
- [ ] No text is under 12px. No external host is requested.
- [ ] Every text pair the task introduces reaches 4.5:1 in both modes. Series colours are
      graphics only.
- [ ] Light and dark screenshots are saved under
      `docs/design/praxis-design-system/adoption/` and sent to the operator.
- [ ] `docs/skill-patterns.md` §8 "Adoption status" names the plugin as adopted.

Playwright: `/Users/evanstern/praxisflux-explorer/work/pw/node_modules/@playwright/test`,
required by absolute path. Do not install it into the repo.

## Per-task artifacts required before PR

- [ ] `specs/082-*` (TASK-0167), `specs/083-*` (TASK-0168) and `specs/084-*` (TASK-0169) each
      carry a real `spec.md`, `plan.md` and `tasks.md`, committed on the task branch. Check
      the number against `origin/main` and every remote branch at claim time; renumber on
      collision.
- [ ] The card carries its Spec marker from the claim commit, and phase ACs are seeded
      from `tasks.md` before implementation dispatch.
- [ ] The card carries one `Dispatch: tier=<tier> pinned=<id> served=<id>` line per dispatch.
- [ ] Advisor lines: none expected. The session model equals the advisor model
      (`claude-fable-5-2`), so `sweep-lanes` and `sweep-conflict` are no-ops.
- **Escape lines (operator-signed only):** none.

## Concurrency & conflict doctrine

- **Hotspots:** every `*/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, the
  `pdlc:grounding BEGIN v<version>` stamp in `AGENTS.md`, `docs/wiki/CAPSULES.md`,
  `docs/wiki/INDEX.md`, `.board/links.json`, and the "Adoption status" paragraph of
  `docs/skill-patterns.md` §8.
- **Version.** A lane sets its version only when its turn to merge comes. Until then it
  carries the bump as its last commit, so a rebase can drop and redo it.
- **Pin format:** blob pins throughout (`migrate-pins.mjs --check` exit 0). Every branch
  rebases; every PR squash-merges.
- After every history move, re-run all gates and the freshness probe.
- **Claim before work:** the first commit of a task claims it (card → In Progress, spec
  stub, Spec marker) on the task branch cut from `origin/main`; push at once; never
  force-push a claim. A rebase of a later lane needs a force-push of work commits; use
  `--force-with-lease`, and only on this sweep's own branches.
- No lane edits `lib/html/base.html` or a stamped region. A lane that needs a suite change
  stops and reports; that is a change to the foundation, not adoption.
- Verify a PR is merged (`gh api … --jq .merged`) before deleting its branch/worktree.

## Operator checkpoints (do not proceed silently)

- **Look before merge.** These are visual changes. For each task the orchestrator sends the
  light and dark screenshots and waits for the operator's word before merging. Each merge
  publishes a public release (v2.2.0, v2.3.0, v2.4.0).
- **Built courses already in the repo.** `docs/course/` and `docs/courses/TASK-*/` are built
  courses that load Google Fonts. Proposed ruling: leave them as built. Rebuild
  `docs/course/` only if a gate or test runs the course gate on it. Resolved by the
  operator's sign-off answer.
- **The praxisflux explorer site** at `/Users/evanstern/praxisflux-explorer/` is outside the
  repo. This sweep does not rebuild it.
- A text pair that cannot reach 4.5:1 with a suite token. Do not invent a colour.
- Tier escalations; lane amendments (amend this file, note why, tell the operator).

## Done means

TASK-0167, TASK-0168 and TASK-0169 are Done on the board, each through its own merged PR.
Each card still carries its Spec marker. `specs/082-*`, `specs/083-*` and `specs/084-*` each
hold `spec.md`, `plan.md`, `tasks.md`. All gates above are green on main. The wiki is fresh.
`docs/skill-patterns.md` §8 names all three plugins as adopted and no longer mentions a
Google Fonts exception. `git worktree list` shows no `task-0167`, `task-0168` or `task-0169`
worktree. This file's log is complete and its status is `done`.

## Execution log

| date | task | PR | merge | tokens/cost (best-effort) | notes |
|------|------|----|-------|---------------------------|-------|
| 2026-12-25 | TASK-0167 | #177 | merged 5acfacfd, release v2.2.0 published (operator: "Merge PR 177") | 3 sonnet dispatches, ~390k tokens | phases 1–3 done; CI green; branch at 2.2.0 |
| 2026-12-25 | TASK-0168 | #178 | merged 09be4b84, release v2.3.0 published (operator: "Merge PR 178") | 2 sonnet dispatches, ~326k tokens | phases 1–3 done; open: diagram text under 12px at 1280 wide |
| 2026-12-25 | TASK-0169 | #179 | merged a9f5439d, release v2.4.0 (operator: "Merge PR 179") | 2 sonnet dispatches, ~343k tokens | phases 1–4 done; open: per-course accent removed (spec 084 R4), old courses fail the new gate |
