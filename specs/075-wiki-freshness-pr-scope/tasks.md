# Tasks 075

## Phase 1: Gate logic
- [x] T001 repin-window.mjs: `--no-merges` in noteWindow; add `resolveBase`; extend test/repin-window.test.mjs (merge-commit case)
- [x] T002 freshness.mjs: options object (`scope`, `base`, `fanoutMax`), pr-scope downgrade, fail-closed base, `stale` list, fan-out warning with `fanout_exempt`; tests in test/grounding-wiki.freshness.test.mjs (inside, outside, pin-only, re-pinned-own-drift, missing base, fan-out, exemption)

## Phase 2: Runner and action surface
- [x] T003 run-gates.mjs: `--scope`/`--mode`/`--base`/`--fanout-max`, usage errors, report mode exit 0, GITHUB_STEP_SUMMARY and GITHUB_OUTPUT writes; tests in test/run-gates.test.mjs
- [x] T004 action.yml inputs and outputs; docs/consuming-gates.md (inputs, outputs, D29 two-job example)

## Phase 3: Doctrine and release
- [ ] T005 pdlc/skills/sweep/SKILL.md step 9 wave re-ground sentence; skill version 0.26.0; `node scripts/sync-version.mjs 1.1.0`; full `node --test` green

## Phase 4: Grounding
- [ ] T006 wiki-update for notes whose sources changed; freshness gate green
