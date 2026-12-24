# Delivery

Every run ends with:
1. **A local folder:** `<OUT>/site/` opens straight from disk (`index.html`). Give the user its absolute path.
2. **A claude.ai artifact**, when the user has the `claude-artifacts` connector. Check whether its tools (`mcp__claude-artifacts__*`) are available; if they are not, skip this step and say so.

## Artifact steps

1. Call the connector's `guide` tool with `topic: "pages"` and follow its rules. Its rules win over this file.
2. Declare the downloads capability **before** the first publish that uses it, so the System export buttons can save files:
   - `describe_capabilities`;
   - then `declare_capabilities` with downloads enabled, as the guide describes.
3. Publish with `publish_files`:
   - `index.html`, `app.js`, `data.js` and every file in `img/`, each with `as` = its path relative to `site/`;
   - `title` = the explorer title;
   - `icon` = `map`.
4. To update an existing artifact later:
   - `list_files`, then `publish_files` with `slug` and `base_version`;
   - send `shared_live` when it is shared (`org`, `users` or `public`);
   - list only the changed files.
5. Tell the user the artifact URL. Say you **created** or **updated** the artifact, never "published". It starts private, and the user decides whether to share it.

Before publishing, add a `<meta name="claude:search" content="…">` in `index.html` that says what the explorer is, its levels, the tour, the glossary and the System export (under about 600 characters).

## Final report to the user

- The local path and the artifact URL (when created).
- Counts: zones, components, glossary terms, tour steps, boxes per level.
- How images were made (provider or SVG icons), and any image that fell back.
- The checks that passed. The checks that were skipped, and why (for example, no Playwright).
- Open questions found in the sources (`model.openQuestions`), so the team can settle them.
- How to update it: run the skill again on the same `<OUT>`. It resumes from `work/state.json`, or it can redo only one level, zone or the images.
