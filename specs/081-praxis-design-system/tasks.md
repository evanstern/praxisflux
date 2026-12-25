# Tasks 081

## Phase 1: Tokens and base styles
- [x] T001 lib/html/base.html: Neutral grey values and the new token names in the praxisflux:tokens region, all four blocks (R1, R2)
- [x] T002 lib/html/base.html: serif headings, focus ring, 12px minimum, reduced motion, no literal colour outside the region (R3)
- [x] T003 test/design-tokens.test.mjs: contrast pairs in both modes; no URL in the region (R6)

## Phase 2: Mark, stamp and usage rules
- [x] T004 lib/html/base.html: praxisflux:mark-css, praxisflux:mark, praxisflux:stamp-css and praxisflux:stamp regions; ring coloured by CSS classes (R4)
- [x] T005 scripts/sync-shared.mjs and educate/templates/.template/deck.html: stamp the four new regions (R4)
- [x] T006 lib/toolkit/praxis-design.md: usage rules, with the reference file named (R5)

## Phase 3: Consumers
- [x] T007 Run sync-shared and sync-lib; make the educate and research tests and gates pass (R7)
- [x] T008 Build one educate deck and one research artifact page; load each in light and dark; save screenshots under docs/design/praxis-design-system/adoption/ (R7)

## Phase 4: Policy, release and gates
- [ ] T009 docs/skill-patterns.md §8: the D1 and D2 policy; README.md and AGENTS.md where they state the old policy (R8)
- [ ] T010 Marketplace version 2.1.0 through scripts/sync-version.mjs; edited skill versions (R9)
- [ ] T011 Re-verify and re-pin wiki notes that pin changed files; regenerate CAPSULES.md if needed (R9)
- [ ] T012 All repo gates pass (R9)
