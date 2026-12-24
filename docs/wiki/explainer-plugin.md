---
name: explainer-plugin
description: The explainer plugin — builds cited, house-style HTML explainers (PR explainers, architecture sites, decision briefings, onboarding guides) from wiki-first facts; read-only check suite in gates/, Stop hook keeps built dist/ pages self-contained.
kind: component
sources:
  - explainer/.claude-plugin/plugin.json@e54ba62a6e6fe544f743120d3ea8ec083527f724
  - explainer/README.md@2e22249073b69ea0297509576b57e28d3edfb768
  - explainer/skills/explainer/SKILL.md@f042dc487bc2c9bde4c501ec27434a38b0b0b2b8
  - explainer/agents/fact-gatherer.md@ee03a95205cd3180991285b308427fbfc25e7a1b
  - explainer/agents/fact-checker.md@16bf3f40c757b8fb60c05a098676186d977ef733
  - explainer/gates/check.mjs@34e618e1c7bea32a6afd58a9335061c378c9bd62
  - explainer/gates/explainer.mjs@016b1900b9947ca513314bf304c1d1335ddf30b8
  - explainer/hooks/hooks.json@4901ef0346550afd369f47fe4df560d2081047ae
  - explainer/scripts/explainer.mjs@430f1f4ab918323c84fb4f60e8a1a39ee6e1997c
  - explainer/scripts/lib/check.mjs@cc9acb9410931dc2fffca70797afb78d640590b3
  - explainer/scripts/lib/plant.mjs@d9fd0cf6fcc1b77a6f17c436df4234f7e8e5e930
  - explainer/templates/AGENTS.md@513897e15305587560c58b8a34ed25f771d0930c
---

# explainer plugin

The `explainer` plugin (lockstep with the marketplace version; skills `explainer` and
`explainer-answer` at their own `version:`) builds **cited, house-style HTML explainers**:
PR explainers, architecture sites, decision briefings, and onboarding guides. `/explain`
runs interview → gather → outline approval → parallel page-writing → build → fact-check →
check (with a bounded per-page fix loop) → publish → commit. `/explain-answer` answers
open comment threads on a published artifact from the same facts. It uses the
**favored-home** placement model ([[skill-patterns]]): every artifact lives in
`docs/explainers/<name>/`.

## How it works

**Wiki first.** Every profile lists a `wiki` source kind first, and the where-to-look
interview pre-selects "Grounding wiki". When `docs/wiki/INDEX.md` exists, the
fact-gatherer reads the corpus ([[grounded-corpus-spec]]) before code and cites notes as
`file` sources. A note stale against its pin (a blob sha per source, or the legacy
`verified_against` commit) is not trusted — the gatherer cites code instead. The
fact-checker checks wiki-cited facts against a code path the note lists, and the code wins
on disagreement. A project with no wiki loses nothing.

**Checks split along [[gates-convention]].** `gates/check.mjs` holds the read-only checks
(markup balance, `node --check` piped on stdin, self-containment, titles, references,
house-style rules, brand tokens, the fact-checker verdict, and `wiki.fresh`). It never
writes. `scripts/lib/check.mjs` orchestrates them and owns everything that writes: the
browser runs and their screenshots, `fact.real-fresh` (re-running generators caches
`dist/gen/`), and `dist/check.json` + `dist/check-report.md`.

**`wiki.fresh`** warns (never errors) when a cited `docs/wiki/` note's sources changed
after its pin — a blob-pinned note by recomputing each source's current content hash (no
history read), a legacy note against its `verified_against` commit. It mirrors
grounding-wiki's freshness rule without importing that plugin — plugins compose through
files, not code.

**Self-containment** uses [[selfcontained-verifier]]'s `externalLoads` in both the
`self.contained` check and the Stop hook ([[gate-runner]]). The hook resolves every
directory holding `contents.json` + `dist/` and blocks while a built page loads an
external resource.

**Planting.** `explainer.mjs plant [--check] [--force]` lands a marked block from
`templates/AGENTS.md` in the host's `AGENTS.md` — created, appended, or replaced between
markers — plus a thin `@AGENTS.md` pointer kept in `CLAUDE.md`; text outside the markers
is never touched. A legacy block still resident in `CLAUDE.md` (pre-074) reports `drifted`
and migrates only under `--force`, never silently. Pipeline step 0 runs `--check`.

## Connections

- [[chassis]] — reached through the committed `lib` symlink (`selfcontained`,
  `markdown`, `project-root`, `gate-runner`, `template`).
- [[grounding-wiki-plugin]] — produces the corpus explainer reads first.
- [[codebase-to-course-plugin]] — the sibling render plugin; separate page shells by design.
- [[architecture-explorer-plugin]] — the interactive, multi-level architecture renderer.

## Operational notes

- Node built-ins only. The `browser.*` checks report `skipped` with no browser;
  `EXPLAINER_NO_BROWSER=1` forces that.
- `check` exit codes: 0 clean, 1 an error-level check failed, 2 usage error (no `dist/`),
  3 `fact.checker` pending.
- Tests live in `test/explainer/` (moved out of the plugin so packaging ships no tests).
