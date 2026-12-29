# Plan 095

`.specify/memory/constitution.md` is an unfilled template. This plan is checked against
`docs/principles.md`, `docs/skill-patterns.md` §8, `lib/toolkit/praxis-design.md` and the
constraints in `docs/decisions/task-0170-marks.md`.

## Files

- `lib/html/marks.html` — new. Copy the token region from `lib/html/base.html` between the
  same `praxisflux:tokens` markers, and register the file as a consumer in
  `scripts/sync-shared.mjs` so the tokens cannot drift.
- `scripts/sync-shared.mjs` — the consumer entry only.
- `lib/toolkit/praxis-design.md` — the "Plugin marks" section.
- Each plugin's vendored `lib/` — written by the vendoring step (find it: `scripts/`,
  `docs/skill-patterns.md`, the test that checks vendored copies).
- `test/marks.test.mjs` — new.
- `docs/design/marks/round-1.html` — read only; the art source.

## Method

1. Find the vendoring step and how `base.html` reaches the plugins.
2. Write the failing tests.
3. Build `marks.html` from the chosen art. Vendor. Tests pass.
4. Proof in Chromium, light and dark; contrast measures.

Proof files go in `/private/tmp/claude-501/s/410606641500/scratchpad/proof-0170/`, never in
the repo. Playwright: require
`/Users/evanstern/praxisflux-explorer/work/pw/node_modules/@playwright/test` by absolute path.

## Dispatch

One sonnet implementer for phases 1 and 2. Phase 3 is release plumbing done by the
orchestrator.

## Risks

- A file under `lib/` is released surface; `check-version-bump` wants the version rise
  (phase 3). Some skills may need their own `version:` rise if a skill file changes; no
  skill file changes here.
- Wiki notes pin `lib/html/base.html` and `scripts/sync-shared.mjs`. A change to
  `sync-shared.mjs` makes its note stale; the orchestrator re-verifies it in phase 3.
- The docs gate may require the new file to be named in README or AGENTS.md.
