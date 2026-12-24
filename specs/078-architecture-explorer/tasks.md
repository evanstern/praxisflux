# Tasks 078

## Phase 1: Plugin and de-brand
- [x] T001 Scaffold with scripts/new-plugin.mjs; copy the skill, references and scripts into the layout in plan.md
- [x] T002 Replace <SKILL_DIR> with ${CLAUDE_PLUGIN_ROOT} paths (R2)
- [x] T003 De-brand per plan.md: themes, variable names, system and source examples, contact-sheet background, trigger description (R3)

## Phase 2: Decisions
- [x] T004 D1: check_links.mjs replaces check_links.py; references updated
- [x] T005 D2: system font stack; gates/site.mjs read-only output gate; verification.md updated
- [x] T006 D4: ComfyUI provider in images.md and Phase 0 detection; R6 Playwright wording

## Phase 3: Tests
- [x] T007 test/architecture-explorer-*.test.mjs: assemble, check_layout, check_links, gate, de-brand assertion; node --test green

## Phase 4: Docs and version
- [x] T008 README.md, AGENTS.md, docs/wiki note with INDEX and CAPSULES entries; check-docs and freshness gates green
- [x] T009 sync-version 1.6.0; skill version 0.1.0; versions-consistent check green
