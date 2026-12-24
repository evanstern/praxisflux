# Plan 078

Checked against `docs/principles.md` and `docs/skill-patterns.md`. The plugin composes with
nothing: it reads the caller's sources and writes only inside a caller-named output folder.
It plants nothing, so it ships no Stop hook. Source for every copied file:
`/Users/evanstern/architecture-explorer` (read-only; never edit it).

## Design

- **Scaffold.** Run `node scripts/new-plugin.mjs architecture-explorer`. It stamps
  `plugin.json`, the vendored `lib/`, the marketplace entry and the README row. Fill the
  TODOs it leaves.
- **Layout.**
  - `architecture-explorer/skills/architecture-explorer/SKILL.md` and `references/*.md`.
  - `architecture-explorer/scripts/`: `assemble.mjs`, `check_layout.mjs`, `shoot.mjs`,
    `check_links.mjs` (new, D1), `images_to_webp.py`.
  - `architecture-explorer/gates/site.mjs` and a `gates/cli.mjs` entry (R5).
- **Paths (R2).** Replace `<SKILL_DIR>` with `${CLAUDE_PLUGIN_ROOT}/skills/architecture-explorer`
  for references and `${CLAUDE_PLUGIN_ROOT}/scripts` for scripts, in `SKILL.md` and every
  reference file.
- **De-brand (R3).**
  - Themes: delete the source organization's column and its image palette. Neutral is the default.
    Intake question 4 offers Neutral (default) or custom hex values.
  - Rename `--lilac` to `--tint` and `--lilac-s` to `--tint-s` everywhere. Replace the word
    "lilac" with "tint". Replace "sunflower" and "purple" wording with theme-neutral words.
  - Replace the source's example system name with the invented system "Harbor". Replace the Confluence
    and standup examples with "design doc v3" and "planning meeting transcript".
  - `images_to_webp.py`: contact-sheet background becomes neutral `(241, 245, 249)`.
  - Trigger description: drop the phrase that names the source's example system.
- **D1.** `check_links.mjs`: same contract as `check_links.py` (reads `docs.json`, HEAD then
  GET with a browser-like User-Agent, writes `ok`, `status`, `checked` back, exit 1 on any
  failure). Node built-ins only (`fetch`). Accept an injected fetch for tests. Delete
  `check_links.py`. Update every reference to it.
- **D2.** `site-spec.md` and `themes.md`: a system font stack
  (`system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`); "no external request is
  allowed". `gates/site.mjs`: read every `.html`, `.js` and `.css` file under `<OUT>/site/`
  and report any external load. Reuse `lib/selfcontained.mjs` for HTML; for JS and CSS,
  report `http(s)://` URLs used in `fetch(`, `import`, `@import`, `url(` or `src=`.
  Documentation links in `data.js` are data, not loads, and pass. The gate never writes.
  `verification.md` runs the gate and names the diagrams.net viewer check as an optional
  network step.
- **D4.** `images.md` gains a "ComfyUI (local)" provider before "Local tool or skill":
  detection, the model-installed check, generation on pure white, the corner flood-fill,
  and the consent rule for downloads. `SKILL.md` Phase 0 detects it and lists it.
- **R6.** `SKILL.md` Phase 4 and `verification.md` state the Playwright choices.
- **Tests (R7).** `test/architecture-explorer-*.test.mjs` with small fixtures under
  `test/fixtures/architecture-explorer/`. Follow the style of the explainer tests.
- **Docs (R8).** README plugin section, `AGENTS.md` if it lists plugins, a new
  `docs/wiki/architecture-explorer-plugin.md` note with blob pins plus INDEX and CAPSULES
  entries per the grounding-wiki rules.
- **Version (R9).** `node scripts/sync-version.mjs 1.6.0`; skill `version: 0.1.0`.

## Risks

- `lib/selfcontained.mjs` may flag relative `app.js` and `data.js` loads. If it does, the
  gate filters relative paths and reports only absolute external URLs.
- The scaffolder may stamp a skill skeleton that conflicts with the copied `SKILL.md`. The
  copied, edited file replaces the skeleton.
