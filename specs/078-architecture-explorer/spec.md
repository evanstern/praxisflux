# Spec 078 — Adopt the architecture explorer as a praxisflux plugin

**Task:** TASK-0161 · **Status:** signed off (operator, 2026-12-24, in chat: "Sign off all four" — D1–D4 as recommended) ·
**Created:** 2026-12-24 · **Precedent:** TASK-0137 (explainer adoption)

## Problem

The architecture explorer is a single skill at `/Users/evanstern/architecture-explorer`
(one `SKILL.md`, ten reference files, five scripts, dated 2026-12-23). It builds an
interactive architecture page: four detail levels, a request tour, a glossary and a draw.io
export. An orchestrator briefs subagents for the model, the texts, the diagrams, the images,
the site and the verification.

No praxisflux plugin renders this output. The explainer `architecture-site` profile renders
cited prose pages with static SVG diagrams. The explorer renders one interactive,
multi-level diagram for a mixed audience. The two stay separate plugins.

The source cannot ship as it stands. It carries one organization's palette and system
names, it has no plugin wiring, and its site loads a web font.

## Evidence (operator's Mac, 2026-12-24)

- All five scripts pass syntax checks (`node --check`, `py_compile`). Node 22.23, Python
  3.12 and Pillow 12.3 are present.
- ComfyUI 0.50.0 answers at `127.0.0.1:8188`. It generated one 1024×1024 tile with the
  Z-Image Turbo template. The tile passed `images_to_webp.py` (0 problems) after a corner
  flood-fill removed the white background.
- The Ollama model `eriktonon/qwen-image-2.1-turbo-uncensored` returns text only. It is
  not an image provider.
- Codex CLI 0.167.0 reports `image_generation stable true`.
- `shoot.mjs` finds no Playwright: no project install and no global install exists.
- No full skill run has happened. A full run is an interview-driven, multi-agent job.

## Organization material to remove

| Material | Where |
|---|---|
| The source organization's palette as default theme, and the line that names its teams | `SKILL.md`, `references/themes.md` |
| The source organization's example system name | `SKILL.md` description, `references/data-contract.md`, `references/writing-guide.md` |
| Confluence and standup source examples | `references/data-contract.md`, `references/architect-guide.md` |
| `--lilac` and `--lilac-s` variable names; "lilac" wording | `references/themes.md`, `site-spec.md`, `drawio-export.md`, `images.md` |
| Purple and sunflower image palette | `references/themes.md` |
| Lilac contact-sheet background `(236, 230, 248)` | `scripts/images_to_webp.py` |

## Decisions

The operator signed off every recommendation below on 2026-12-24.

### D1 — Python scripts

`check_links.py` uses only the standard library. `images_to_webp.py` needs Pillow to encode
WebP; Node has no built-in WebP encoder.

**Recommendation:** port `check_links.py` to Node (`check_links.mjs`, built-ins only). Keep
`images_to_webp.py` as the one Python script. It runs only on the PNG image path; the SVG
path needs no Python.

### D2 — Self-contained output

The site spec allows one external request: the Google Fonts stylesheet for Source Sans 3.
The diagrams.net viewer loads only in one verification step, never in the site.

**Recommendation:** replace the web font with a system font stack, as the explainer does.
The site then makes no external request. The site stays multi-file (`index.html`, `app.js`,
`data.js`, `img/`). The output gate checks every site file for external loads with
`lib/selfcontained.mjs`. The diagrams.net viewer check stays optional and is named as a
network step.

### D3 — Default theme

**Recommendation:** ship the Neutral theme as the default and keep the custom-hex path.
Rename `--lilac` to `--tint` and `--lilac-s` to `--tint-s`. A praxis theme is out of scope
here: it belongs to the praxis design system, which needs its own card and a design-rounds
pass.

### D4 — ComfyUI as an image provider

**Recommendation:** add ComfyUI as a detected provider beside Codex, OpenAI and Gemini.
Detection: the `mcp__comfy-mcp__*` tools are present, or `127.0.0.1:8188/system_stats`
answers. The reference file states three steps: confirm an image model is installed,
generate on pure white, remove the background with a corner flood-fill. The skill never
downloads a model without the user's consent.

## Requirements

- **R1 Plugin wiring.** The plugin lives at `architecture-explorer/`. `scripts/new-plugin.mjs`
  stamps `plugin.json`, the marketplace entry and the README row. The skill moves to
  `architecture-explorer/skills/architecture-explorer/` with its `references/`. The scripts
  move to `architecture-explorer/scripts/`.
- **R2 Paths.** Every brief names bundled files through `${CLAUDE_PLUGIN_ROOT}`. The
  `<SKILL_DIR>` placeholder is removed.
- **R3 De-brand.** No shipped file contains a term from the table above. A test asserts it.
- **R4 Decisions.** D1–D4 are implemented as signed off.
- **R5 Gate.** `architecture-explorer/gates/` holds a read-only output gate for D2. It
  never writes to disk.
- **R6 Playwright.** `shoot.mjs` keeps its lookup order. The skill text states that the
  user chooses an install or sets `PLAYWRIGHT_MODULE`; the skill asks before it installs.
- **R7 Tests.** `test/architecture-explorer-*.test.mjs` cover `assemble.mjs`,
  `check_layout.mjs`, `check_links.mjs`, the gate and the de-brand assertion. `node --test`
  passes.
- **R8 Docs.** `README.md`, `AGENTS.md` and `docs/wiki/` describe the plugin.
  `scripts/check-docs.mjs` and the wiki freshness gate pass.
- **R9 Version.** The marketplace version takes a minor bump from main's version at PR
  time. The skill carries its own `version:`.

## Out of scope

- The praxis design system (suite-wide palette and tokens).
- A Stop hook or a planted `AGENTS.md` block. The skill builds into a caller-named output
  folder and plants nothing.
- A full explorer run as a CI test.
