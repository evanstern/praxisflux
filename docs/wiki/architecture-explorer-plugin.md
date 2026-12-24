---
name: architecture-explorer-plugin
description: The architecture-explorer plugin — briefed subagents build an interactive multi-level architecture page (Overview map, Intermediate, Technical and System diagrams, request tour, glossary, draw.io export) into a caller-named output folder; checker scripts, a read-only external-load gate in gates/, no Stop hook. Load when changing its skill, references, scripts or gate.
kind: component
sources:
  - architecture-explorer/.claude-plugin/plugin.json@c0e87368f1d04be419ac7a3208c79f6fc38d7715
  - architecture-explorer/skills/architecture-explorer/SKILL.md@74e2fc7ef8357829fcb9d95ee61587c6c88efde2
  - architecture-explorer/skills/architecture-explorer/references/data-contract.md@5b3d560d43e14d96a15aa6130b77567ceab25cfb
  - architecture-explorer/skills/architecture-explorer/references/images.md@e8bb503e73477ec513fc501e9b98d6caff66a60f
  - architecture-explorer/skills/architecture-explorer/references/site-spec.md@2e3892c723b442efd52556284e56475b74dbc5e0
  - architecture-explorer/skills/architecture-explorer/references/themes.md@1ec2eb05dbecdd2aaa1c85a9939a9f03ef574d4f
  - architecture-explorer/skills/architecture-explorer/references/verification.md@195c0cc601d09527c106f7038978d371463d35da
  - architecture-explorer/gates/site.mjs@24d04a76806196d08f744ec50abb4786228c19ab
  - architecture-explorer/gates/cli.mjs@812873f07c27eedde72f79d1e70d930344dd3dab
  - architecture-explorer/scripts/assemble.mjs@71393b7898fa76b7ec92836fbabb692331817d8f
  - architecture-explorer/scripts/check_layout.mjs@d5f052f96ecc51772116cd195cc951bf03c7a126
  - architecture-explorer/scripts/check_links.mjs@29dd52959d4c0c297b18d7b8464f184df7b9fb57
  - architecture-explorer/scripts/images_to_webp.py@6409251581c7f6554a35f0bdd4ebbc1a36880528
  - architecture-explorer/scripts/shoot.mjs@602b0b83a7307c398371fc1153f011d4b4c92674
---

# architecture-explorer plugin

The `architecture-explorer` plugin (lockstep with the marketplace version; skill at its own
`version: 0.1.1`) builds one **interactive architecture page** for a mixed audience from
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
- `shoot.mjs` runs the browser checks. It finds Playwright through `PLAYWRIGHT_MODULE`, the
  current project, then a global install; the skill asks before installing it.
- `images_to_webp.py` (needs Pillow for PNGs) converts generated images.

**Images.** `references/images.md` lists the providers: local ComfyUI (generate on white,
flood-fill the background away, never download a model without consent), Codex CLI, the
OpenAI and Gemini image APIs, another local tool, or SVG icons.

**Theme.** Neutral is the default, custom hex values are the alternative. The site uses a
system font stack.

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
