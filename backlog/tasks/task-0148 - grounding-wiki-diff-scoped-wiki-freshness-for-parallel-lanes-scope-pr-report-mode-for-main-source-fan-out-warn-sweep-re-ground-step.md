---
id: TASK-0148
title: >-
  grounding-wiki: diff-scoped wiki-freshness for parallel lanes (scope: pr),
  report mode for main, source fan-out warn, sweep re-ground step
status: In Progress
assignee:
  - '@claude'
created_date: '2026-11-29T06:31:00Z'
updated_date: '2026-11-29T06:48:00Z'
labels:
  - gates
  - grounding
  - ci
dependencies: []
priority: high
ordinal: 175000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Origin: the-stacks decision-0041 (D29, INF-80, commit d031b595), agreed between the operator session and the-stacks CTO on 2026-11-29. Problem: the freshness gate checks git log <pin>..HEAD -- <sources> at the PR merge ref. With N parallel lanes, every merge that touches a pinned source stales every sibling PR. The siblings then re-pin notes they never touched, and those re-pins conflict with each other on the same frontmatter line. The-stacks PRs #217 and #219-221 went red this way. Fix: a new CI mode that blocks only on drift the PR itself caused. grounding-wiki/gates/repin-window.mjs already computes this as the 'inside' verdict, but stop-docs.mjs reads inside as an excuse. CI must read inside as the blocking verdict and outside as a notice. Consumer: the-stacks TASK-0370 bumps its gates.yml pin to the release this task cuts. Related: TASK-105 (sign-off artifact). Its hotspot note applies: sequence this task with TASK-105 and TASK-96 for edits to pdlc/skills/sweep/SKILL.md.

Spec: specs/075-wiki-freshness-pr-scope
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 action.yml accepts scope: pr for wiki-freshness. A STALE note blocks only when the note is inside per repin-window.mjs: the PR's own non-merge commits touch its sources. Outside (inherited) staleness prints a notice and does not fail.
- [ ] #2 scope: pr uses base origin/$GITHUB_BASE_REF, passes --no-merges so the synthetic refs/pull/N/merge commit never reads as inside, and fails closed when the base does not resolve
- [ ] #3 A pin-only PR passes, and so does a PR that re-pins its own drift to its branch head while main has moved since
- [ ] #4 action.yml accepts mode: report. The gate runs in full, always exits 0, writes a GitHub job summary, and emits the stale-note list as a step output so a consumer can upsert one tracker card
- [ ] #5 The freshness gate soft-warns when one source file is listed in more than N notes (default 2). A per-note frontmatter key, styled like size_budget_exempt, exempts a note with a stated reason
- [ ] #6 pdlc/skills/sweep/SKILL.md gains a re-ground step after each wave's last merge. The step is framed as a handler for merge-induced drift, and per-PR re-pins of a PR's own drift stay the primary obligation
- [ ] #7 Tests cover the inside, outside, pin-only, merge-ref and missing-base verdicts, report mode, and the fan-out warn
- [ ] #8 docs/consuming-gates.md documents scope and mode. A release tag is cut (v1.0.3 or the next free version) with the lockstep version bumps
- [ ] #9 Spec phase: Gate logic
- [ ] #10 Spec phase: Runner and action surface
- [ ] #11 Spec phase: Doctrine and release
- [ ] #12 Spec phase: Grounding
<!-- AC:END -->
