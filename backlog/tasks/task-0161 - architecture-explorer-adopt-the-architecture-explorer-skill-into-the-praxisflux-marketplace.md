---
id: TASK-0161
title: >-
  architecture-explorer: adopt the architecture explorer skill into the
  praxisflux marketplace
status: Done
assignee:
  - '@claude'
created_date: '2026-12-24T06:15:59Z'
updated_date: '2026-12-24T06:42:47Z'
field_updated_at:
  status: '2026-12-24T06:42:47.848Z'
  assignee: '2026-12-24T06:16:12.256Z'
  content: '2026-12-24T06:42:47.848Z'
labels:
  - plugin
  - architecture-explorer
dependencies: []
priority: medium
type: feature
ordinal: 186000
workflow_history:
  - at: '2026-12-24T06:16:02Z'
    status: To Do
  - at: '2026-12-24T06:16:12Z'
    from: To Do
    status: In Progress
  - at: '2026-12-24T06:42:47Z'
    checked: {ac: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]}
  - at: '2026-12-24T06:42:47Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Adopt the architecture explorer skill as a praxisflux plugin. The skill builds an interactive architecture page from design docs, code, transcripts or an interview. The page has four detail levels, a request tour, a glossary and a draw.io export. An orchestrator skill briefs subagents for the model, the texts, the diagrams, the images, the site and the verification.

Source: /Users/evanstern/architecture-explorer (one SKILL.md, ten reference files, five scripts; dated 2026-12-23; not a git repo). The operator chose on 2026-12-24 to adopt it into this public repository.

Why: no praxisflux plugin renders an interactive, multi-level architecture diagram. The explainer architecture-site profile renders cited prose pages with static SVG diagrams. The two outputs serve different readers.

Organization material to remove: the source organization's default palette and the line that names its teams; the source's example system name in the trigger description, the data contract and the writing guide; the Confluence and standup examples; the lilac variable names, the purple and sunflower image palette, and the lilac contact-sheet background in images_to_webp.py.

Gaps against docs/skill-patterns.md:
- The skill has no plugin.json, no marketplace entry, no version, no gates, no tests.
- Two scripts are Python (check_links.py, images_to_webp.py). The chassis is Node.
- The site loads Source Sans 3 from Google Fonts and the diagrams.net viewer. lib/selfcontained.mjs forbids external fetches.
- The site is three files plus images, not one HTML file.
- shoot.mjs finds Playwright only in a project or global install.

Verified on the operator's Mac on 2026-12-24: all five scripts pass syntax checks. ComfyUI with Z-Image Turbo generated one tile; the tile passed images_to_webp.py after a corner flood-fill. The Ollama model qwen-image-2.1-turbo-uncensored returns text only.

Open decisions for the spec:
1. Keep the Python scripts or port them to Node.
2. How the output meets the self-contained gate (font, diagrams.net viewer, multi-file site).
3. The default theme after the source palette is removed. A praxis theme is a candidate.
4. ComfyUI as a detected image provider beside Codex, OpenAI and Gemini.

Spec: specs/078-architecture-explorer
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The plugin lives at <repo-root>/architecture-explorer/ and is listed in .claude-plugin/marketplace.json in version lockstep.
- [x] #2 No shipped file names the source organization or its systems, palette or internal tools.
- [x] #3 The skill detects a local ComfyUI server and offers it as an image provider; the reference file states the check and the background-removal step.
- [x] #4 The built site passes the output gate the spec selects for decision 2, and the gate runs from the plugin's gates/ directory without writing to disk.
- [x] #5 Tests for the plugin's scripts run from the repo test/ directory and pass under node --test.
- [x] #6 README.md, AGENTS.md and docs/wiki describe the new plugin, and scripts/check-docs.mjs passes.
- [x] #7 The marketplace version is bumped per docs/releasing.md and the skill carries its own version.
- [x] #8 Spec phase: Plugin and de-brand
- [x] #9 Spec phase: Decisions
- [x] #10 Spec phase: Tests
- [x] #11 Spec phase: Docs and version
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-24: spec 078 drafted (specs/078-architecture-explorer/spec.md). Decisions D1-D4 await operator sign-off; no dispatch before sign-off. PR 169 merged first (87a931e) at the operator's instruction, so board commands no longer rewrite the checkout.

2026-12-24: operator signed off D1-D4 as recommended (in chat: 'Sign off all four'). plan.md and tasks.md written; spec linked.

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

Dispatch: tier=sonnet pinned=claude-sonnet-5-6 served=claude-sonnet-5-6

2026-12-24: review by the orchestrator. Organization names removed from the spec, plan, card, test and example system because this repository is public; branch history collapsed to one commit before the first push for the same reason. Gates re-run by the orchestrator: node --test 1441/1441, check-docs ok, versions 1.6.0, wiki freshness ok (47 notes), spec-bridge ok, board mirror ok, version bump ok.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The architecture explorer ships as the praxisflux plugin architecture-explorer (marketplace 1.6.0, skill 0.1.0). The source organization's palette, system names and examples are removed; Neutral is the default theme. check_links is ported to Node (D1). The site uses a system font stack and a read-only gate (gates/site.mjs) rejects external loads (D2). The theme variables are --tint and --tint-s (D3). ComfyUI is a detected image provider with a stated model check and background-removal step (D4). Tests cover assemble, check_layout, check_links, the gate and the de-brand rule. README and docs/wiki describe the plugin. Not verified: a full interview-driven explorer run; only the scripts, the gate and one ComfyUI image through images_to_webp.py were exercised.
<!-- SECTION:FINAL_SUMMARY:END -->
