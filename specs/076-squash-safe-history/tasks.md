# Tasks 076

## Phase 1: Pin format and gate
- [x] T001 pins.mjs helpers; freshness.mjs blob branch, legacy warning, mixed-note fail; noteSources strips `@sha`; tests (fresh, stale, squash-survives, shallow clone, dir add/remove, legacy, mixed)
- [x] T002 repin-window.mjs blob-pin window; tests (inside, outside, missing base)
- [x] T003 repin.mjs one-arg form; planFreshness blob diff and REVIEW fallback; cli.mjs plan emits new command; tests
- [x] T004 migrate-pins.mjs with `--check`; tests (fresh stays fresh, stale stays stale, orphaned pin reported, rerun no-op, exit codes)
- [x] T005 run-gates.mjs shallow-clone check only with legacy pins; explainer runWikiFresh mirror; tests

## Phase 2: Doctrine and detection
- [ ] T006 wiki-update, wiki-build, bootstrap SKILL.md migration check step; wiki-build writes blob pins
- [ ] T007 Doctrine edits per spec R9 (AGENTS.md, pdlc/templates/AGENTS.md, sweep SKILL.md and runbook template, corpus-spec, consuming-gates, releasing); spec-bridge board-vs-branch finding in task notes

## Phase 3: Migrate and release
- [ ] T008 Run migrate-pins on docs/wiki; `backlog config set auto_commit false`; versions (marketplace 1.2.0, edited skills); full `node --test` green

## Phase 4: Grounding
- [ ] T009 wiki-update for notes whose sources changed; freshness gate green
