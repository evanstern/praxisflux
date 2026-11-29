# 075 wiki-freshness for parallel lanes: spec

**Board task:** TASK-0148. **Origin:** the-stacks decision-0041 (D29), Paperclip INF-80, 2026-11-29.

## Problem
`wiki-freshness` checks `git log <pin>..HEAD -- <sources>` at the PR merge ref. When N PRs are open in
parallel, every merge that touches a pinned source makes the notes stale for every sibling PR. Each sibling
must then re-pin notes it never touched, and those re-pins conflict with each other on the same frontmatter
line. The gate blocks the wrong PRs and proves nothing new about them. The-stacks PRs #217 and #219-221 went
red this way on 2026-11-29. `grounding-wiki/gates/repin-window.mjs` already tells drift from this branch's
own work ("inside") apart from drift already on base ("outside"), but only `scripts/stop-docs.mjs` uses it,
and that caller reads "inside" as an excuse.

## Requirements
- **R1 `scope: pr` (AC1).** `wiki-freshness` takes a scope, `full` (default, today's behavior) or `pr`.
  Under `pr`, a STALE note fails only when it is inside the window. An outside STALE note becomes a warning
  that names the note and says the drift came from base. Non-STALE failures stay failures under both scopes:
  unknown pin, missing source, no frontmatter, and capsule-tier fails.
- **R2 Base and merge-ref edges (AC2).**
  - The base is `--base <ref>` when given. Otherwise it is `origin/$GITHUB_BASE_REF` when that variable is
    set. Otherwise it is `origin/main`.
  - The window query passes `--no-merges`, so the synthetic `refs/pull/N/merge` commit never reads as inside.
  - When the base does not resolve, `scope: pr` fails closed: every STALE note fails, with one added problem
    naming the unresolved base.
- **R3 Passing cases (AC3).** A pin-only PR passes, because no note is stale. A PR that re-pins its own drift
  to its branch head while base has moved since also passes: any residual staleness is outside, so it is a
  warning.
- **R4 `mode: report` (AC4).**
  - `mode` takes `enforce` (default) or `report`. Under `report`, the runner prints every result as today and
    always exits 0, except on a usage error (still 2).
  - When `GITHUB_STEP_SUMMARY` is set, the runner appends a markdown summary of the failures and warnings.
  - When `GITHUB_OUTPUT` is set, the runner writes `stale-notes=<comma-separated corpus paths>`, empty when
    none, and `failed=<true|false>`.
  - `mode` applies to all requested gates. It is not specific to wiki-freshness.
- **R5 Fan-out warning (AC5).**
  - The gate warns when one source path is listed in more than N notes. N defaults to 2 and is set by
    `--fanout-max <n>`, or `fanout-max` in the action.
  - A note with `fanout_exempt: <reason>` in its frontmatter is not counted. The warning names the path, its
    count, and the notes that list it.
  - The fan-out check is a warning only. It never fails the gate.
- **R6 Sweep doctrine (AC6).** `pdlc/skills/sweep/SKILL.md` step 9 states that a wave's last merge triggers
  one re-ground pass over whatever went stale on main. That pass handles drift caused by merges. Per-PR
  re-pinning of a PR's own drift stays the primary obligation. The step names the consumer pattern: a
  `scope: pr` PR gate plus a `mode: report` main backstop.
- **R7 Tests (AC7).** Real-git fixtures cover:
  - each verdict: inside fails, outside warns, pin-only passes, a merge-ref merge commit does not read as
    inside, and a missing base fails closed;
  - report mode: exit 0, plus the summary and outputs files;
  - the fan-out warning and its exemption.
- **R8 Contract and release (AC8).**
  - `action.yml` adds the inputs `scope`, `mode`, `base` and `fanout-max`, and the outputs `stale-notes` and
    `failed`.
  - `docs/consuming-gates.md` documents them, with the D29 consumer pattern (PR job plus `push: main`
    report job).
  - The marketplace version bumps a minor version to 1.1.0, because the gate inputs are additive and
    backwards-compatible. `pdlc:sweep` gets its own skill version bump.

## Out of scope
The sign-off artifact (TASK-105). Pinning notes to digests (deferred by D29). Upserting the tracker card: the
consumer builds that from the `stale-notes` output (the-stacks TASK-0370).
