---
name: architecture-explorer-plugin
description: The architecture-explorer plugin — briefed subagents build an interactive multi-level architecture page (Overview map, Intermediate, Technical and System diagrams, request tour, glossary, draw.io export) into a caller-named output folder; checker scripts, a read-only external-load gate in gates/, no Stop hook. Load when changing its skill, references, scripts or gate.
kind: component
sources:
  - architecture-explorer/.claude-plugin/plugin.json@acc7d714cc7ae1e610c45ed89e5292e331fc8530
  - architecture-explorer/skills/architecture-explorer/SKILL.md@92df8b91bb24a1345075ccc5a4f0d6d13e34f10a
  - architecture-explorer/skills/architecture-explorer/references/data-contract.md@5d16d0649df3e39bb6199a0b9be2f648576bad91
  - architecture-explorer/skills/architecture-explorer/references/images.md@13d34a0701992a3ebd1a214edc0d29d1de8cdd75
  - architecture-explorer/skills/architecture-explorer/references/site-spec.md@6c9b0cfb3f9483a4d426dd83b3ab2621025d33e4
  - architecture-explorer/skills/architecture-explorer/references/themes.md@ac14514147e9facb2b781723fe602e2c8f5e75b1
  - architecture-explorer/skills/architecture-explorer/references/verification.md@3b69db3730635e3c27c3145b33903149645d6f9d
  - architecture-explorer/gates/site.mjs@24d04a76806196d08f744ec50abb4786228c19ab
  - architecture-explorer/gates/cli.mjs@812873f07c27eedde72f79d1e70d930344dd3dab
  - architecture-explorer/scripts/assemble.mjs@71393b7898fa76b7ec92836fbabb692331817d8f
  - architecture-explorer/scripts/check_layout.mjs@d5f052f96ecc51772116cd195cc951bf03c7a126
  - architecture-explorer/scripts/check_links.mjs@29dd52959d4c0c297b18d7b8464f184df7b9fb57
  - architecture-explorer/scripts/images_to_webp.py@6409251581c7f6554a35f0bdd4ebbc1a36880528
  - architecture-explorer/scripts/shoot.mjs@684dc131a40247a94375394ef75870c821858c7c
  - architecture-explorer/scripts/text-floor.mjs@22b3f4606ccbce074bca114298085eebd211d9f5
---

# architecture-explorer plugin

The `architecture-explorer` plugin (lockstep with the marketplace version; skill at its own
`version: 0.2.1`) builds one **interactive architecture page** for a mixed audience from
design documents, code, transcripts or an interview. The page has an isometric Overview
map, Intermediate, Technical and System diagrams, per-node details with documentation
links, a "Watch a request" tour, a glossary and a draw.io export. The placement model is
**caller-supplied target** ([[skill-patterns]]): it reads the caller's sources and writes
only inside the caller-named output folder `<OUT>`. It plants nothing and ships no Stop
hook.

## How it works

The skill is an orchestrator. It interviews the user (phase 0), then dispatches subagents,
each with a narrow brief and one reference file: model (with a user checkpoint),
content/diagrams/documentation links/tour/images in parallel, site and glossary,
verification, at most three fix rounds, and delivery. Run state lives in
`<OUT>/work/state.json`; the field names of every `work/*.json` file are fixed by
`references/data-contract.md`.

**Paths.** Briefs name bundled files through `${CLAUDE_PLUGIN_ROOT}`. Reference files carry
the variable name too, so the skill states the plugin root's absolute path in every brief.

**Scripts** (Node built-ins and the chassis, except one Python script):

- `assemble.mjs` merges `work/*.json` into `site/data.js`; broken references exit 1.
- `check_layout.mjs` is the static diagram check; any `error` issue exits 1.
- `check_links.mjs` probes each `docs.json` URL with HEAD, falls back to GET, and writes
  `ok`, `status`, `checked` back. Its fetch is injectable for tests.
- `shoot.mjs` runs the browser checks. It screenshots each level in light and in dark, and
  fails when the page does not follow the OS theme or `#themebtn` does not flip `data-theme`.
  It also fails when `text-floor.mjs` finds diagram text under 12px at 1280px or 375px, a
  horizontal page scroll, or a scrolling stage without keyboard access; `--text-only` runs that
  measure alone. It finds Playwright through `PLAYWRIGHT_MODULE`, the
  current project, then a global install; the skill asks before installing it.
- `images_to_webp.py` (needs Pillow for PNGs) converts generated images.

**Images.** `references/images.md` lists the providers: local ComfyUI (generate on white,
flood-fill the background away, never download a model without consent), Codex CLI, the
OpenAI and Gemini image APIs, another local tool, or SVG icons. The image brief records a
`Theme ground:` line. A site whose line is absent or differs from the theme's `--bg` holds an
old-theme image set: the skill asks before making images again, and the verifier reports it
as `minor`. Only a run that makes every listed image writes the line. A "keep" answer is
recorded in `work/intake.md` as `Old-theme images: kept`; missing images are still made.

**Theme.** Neutral is the default and is the praxis suite palette, with light and dark values
(`references/themes.md`, which also holds the role table and the suite type stacks). A custom
theme replaces `--accent`, `--accent-ink` and `--callout-bg` only. `references/site-spec.md`
requires the OS theme, the `#themebtn` override and one stamp line at the page foot. SVG shapes
take colour from CSS classes. draw.io and PNG exports always use the light values. No external
request is allowed, so the type stacks use installed fonts.

**Text floor.** `references/site-spec.md` ("Stage scale") keeps every level's smallest SVG
text at 12 CSS pixels or more. The map takes a minimum rendered width, and the stage then
scrolls sideways, System included, with a scroll cue and keyboard access.
`references/diagram-layout.md` sets 12.5 diagram units as the smallest diagram font size.

## Output gate

`gates/site.mjs` (`checkSite(outDir)`; CLI `gates/cli.mjs <OUT>`) reads every `.html`,
`.js` and `.css` file under `<OUT>/site/` and reports external loads. HTML goes through
[[selfcontained-verifier]]'s `externalLoads`; scripts and styles are matched on load sites
(`fetch`, `import`, `@import`, `url()`, `src=`). A `window.X = <JSON>` file is data, so
documentation links pass. It never writes ([[gates-convention]]).

## Connections

- [[explainer-plugin]] — the other architecture renderer: cited prose pages with static
  diagrams, where this one renders one interactive multi-level diagram.
- [[chassis]] — vendored `lib/` (`cli`, `selfcontained`).

## Operational notes

- The only step that loads from the network at check time, the diagrams.net viewer check,
  is optional (`references/verification.md`).
- Tests are `test/architecture-explorer-*.test.mjs`; none makes a network call. No test
  runs a full explorer build.
