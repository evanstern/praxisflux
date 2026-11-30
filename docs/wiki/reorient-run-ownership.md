---
name: reorient-run-ownership
description: How reorient runs stay safe across concurrent sessions — the registry lives at the TARGET root each subcommand resolves (never the invoking cwd), worktree-first begin keyed to the target checkout (a shared primary checkout target is refused unless the recorded --shared-checkout override is given), owner + heartbeat on the manifest, Stop gate nagging only the owner, non-blocking orphan notices for stale foreign runs, run-id-keyed synthesis targets, and explicit takeover/abandon semantics.
kind: component
sources:
  - reorient/scripts/run.mjs@7d084b88975f57c7db9b96b843ab1773964cddd3
  - reorient/gates/reorient.mjs@d8debce6c7243b9a7b13516a63c4930639519f95
  - reorient/scripts/stop.mjs@f1dae567bf93ecf222a19ec961bc9be261f8d664
  - lib/gate-runner.mjs@0f011129e1f44fa7c7a2a43eda2c3d17d2ded148
---

# reorient run ownership

The reorient run registry (`.handoff/reorient/runs/` at the **target root** — the root
each `run.mjs` subcommand resolves from its arguments, never the invoking cwd) is
**per-checkout shared mutable state**: every session working in that checkout sees the
same records. A run begun from anywhere targeting root R lands its manifest under R, so
R's sessions — and their Stop gates — can see it; the begin-time cwd is kept on the
manifest as provenance only. Ownership makes that safe for concurrent sessions — each run belongs to the
session that began it, liveness is observable, and adopting someone else's run is always
an explicit act. Formalized from a live incident (promptworld 2026-07-26, praxis TASK-52):
two same-day runs collided on one date-keyed synthesis path while the checkout-wide Stop
gate nagged non-owning sessions until an operator abandoned a live run believing it
orphaned.

## How it works

**Worktree-first begin.** Isolation comes first: `begin` refuses to open a run whose
registry root — resolved from the TARGET root it was given, not from wherever it was
invoked — is a **shared primary checkout**, detected deterministically: `.git` at that
registry root is a *directory*, while a worktree carries a `gitdir:` *file* (non-git
registry roots keep their old behavior). Beginning from a worktree while targeting a
shared primary checkout is therefore refused; targeting a worktree is accepted from
anywhere. The refusal is actionable: it names the recipe
(`git worktree add .worktrees/<name> -b <branch>`) and the override. `--shared-checkout`
permits the shared checkout deliberately; the override is recorded on the manifest
(`sharedCheckout: true` — only when it actually overrode a primary checkout, so a no-op
flag in a worktree leaves no false claim) and surfaced by `list` and `describeOwner`, so
the choice stays auditable. Ownership (below) is defense-in-depth for the permitted
shared case, not a substitute for lane-local registries.

**Owner + heartbeat on the manifest.** `run.mjs begin` stamps `owner` — `sessionId`
(`--session` flag, else `$CLAUDE_CODE_SESSION_ID`, else null), plus `user` and `host`
provenance via `makeOwner` — and `heartbeatAt` (initially `startedAt`). The owning
session's Stop hook refreshes the heartbeat every turn: `stop.mjs` passes a `before`
callback to `runStopHook` that calls `heartbeatOwnedRuns(startDir, sessionId)` —
in-flight runs owned by that session get a fresh `heartbeatAt`; foreign, closed, or
unreadable records are never touched. Writes stay in `run.mjs`, the plugin's only writer.
Because the registry lives at the target, the heartbeat (like the owner's Stop-gate nag)
only flows while the owning session works in the target — an owner who begins from
elsewhere and never enters the target leaves the run aging toward the orphan notice.

**The Stop gate nags only the owner.** `reorientGate` consumes the [[gate-runner]]
session context: `ownsRun(run, ctx.sessionId)` returns true/false/null (null = legacy
record or identity-less session). `resolveRoots(startDir, ctx)` returns runs owned by
this session (always) plus target-scoped ones — scoping keys on the run's recorded
`root` (the target, where the registry lives), so a run begun from anywhere targeting
root R resolves for sessions working in R; `check(runFile, ctx)` blocks only owned
or undecidable runs — undecidable keeps the legacy checkout-wide behavior, now scoped
to the target checkout. A run owned by
another session **never blocks**; `warn(runFile, ctx)` emits a non-blocking notice once
its heartbeat is older than `STALE_HEARTBEAT_MS` (1h): "looks orphaned", with
`describeOwner` provenance (who, from where, begun when, last heartbeat) and the takeover
command.

**Run-id-keyed synthesis targets.** The default synthesis path is
`docs/design/reorient-<run-id>.md` (run ids are `<root-basename>-<timestamp>` with a
collision suffix) — never date-keyed, so concurrent same-day runs cannot collide on one
output path.

**Explicit claim transfer.** `begin` prints the new run's owner and a notice naming the
owner + heartbeat age of any run already in flight for the same root. `list` shows
state, owner, origin, begun-at, and heartbeat age per run — orphan-vs-live is read off
the registry, not guessed. `abandon` is owner-only: for a foreign run it refuses,
printing provenance and pointing at `takeover <id>`, which transfers ownership (printing
who previously held the run, from where, since when) and resets the heartbeat. `finish`
stays open to any session — the output gate proves the artifacts — but notes foreign
ownership on stderr.

## Connections

- Detail note of [[reorient-plugin]]; the ownership-scoped Stop hook rides the `ctx`
  extension in [[gate-runner]] and instantiates [[gates-convention]] per run.
- Same registry shape as [[team-review-plugin]]'s run records, which remain
  checkout-scoped — ownership is so far a reorient-only need born of multi-session use.
- Covered by the [[test-suite]] (`test/reorient.test.mjs` ownership/heartbeat/takeover
  tests; `test/chassis.test.mjs` ctx threading).

## Operational notes

- CLI: `begin … [--session <id>] [--shared-checkout] | finish <id|root> |
  abandon <id|root> [reason] | takeover <id|root> | list [root]` — a directory key
  selects that target's registry; a bare run id falls back to the invoking cwd's
  registry (which, after begin, IS the target's). `$REORIENT_HOME` overrides
  the registry dir (tests) — begin treats the dir three levels above the runs dir
  (where `.handoff/` sits) as the registry root for the worktree-first check.
- With no session identity anywhere (no `session_id` in hook input, no
  `$CLAUDE_CODE_SESSION_ID`), everything degrades to the pre-ownership checkout scoping —
  which worktree-first begin now bounds: reaching that degraded shared state requires the
  recorded `--shared-checkout` override in the first place.
- `STALE_HEARTBEAT_MS` = 1h, exported from `reorient/gates/reorient.mjs`.
