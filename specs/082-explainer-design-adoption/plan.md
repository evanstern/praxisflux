# Plan 082

Checked against `docs/principles.md`, `docs/skill-patterns.md` §8 and
`lib/toolkit/praxis-design.md`.

## Approach

1. **Tokens.** Rewrite the values in `explainer/core/brand/neutral.css` from the R1 table.
   Read each suite value from the `praxisflux:tokens` region of `lib/html/base.html`. Add
   `test/explainer/suite-brand.test.mjs` for R2. Reuse the contrast helper in
   `test/design-tokens.test.mjs` where it exports one; otherwise copy the formula.
2. **Shell.** Replace the font stacks in `explainer/core/shell/shell.css`. Add the stamp line
   to both shell files with a `{{STAMP}}` placeholder for the text. Fill it in the build
   module that fills the other placeholders. Add `SYNCS` entries in `scripts/sync-shared.mjs`:
   the two CSS regions into `shell.css`, the mark region into both shell files. Add a rule in
   `shell.css` that sets `--ink`, `--line-strong`, `--accent`, `--muted` and `--mono` from the
   `--ex-*` values on `.stamp-line` only. Run `node scripts/sync-shared.mjs`.
3. **Proof and release.** Build a page from a fixture under `test/explainer/`. Load it with
   Playwright at `/Users/evanstern/praxisflux-explorer/work/pw/node_modules/@playwright/test`.
   Save the two screenshots. Update §8, the wiki notes and the versions.

## Risks

- `explainer/lib/brand.mjs` `validateBrand` may reject a value form. Keep literal hex values.
- Explainer check rules may count the stamp footer as page content. Run the explainer tests.
- `scripts/sync-shared.mjs` may require every region in every consumer. Use one `SYNCS`
  entry per consumer set.
- The version files are a shared hotspot. Set the version last.

## Version

Marketplace 2.1.0 → 2.2.0 (a change users notice). The orchestrator may raise it again at
merge time.
