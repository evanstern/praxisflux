# Plan 076

Checked against `.specify/memory/constitution.md` and `docs/principles.md`. Gates stay read-only and zero-dependency. Every unknown fails closed.

## Design
- **`grounding-wiki/gates/pins.mjs` (new, small).** Shared helpers: `parsePinnedSource("path@sha")`, `notePins(text)`, `currentSha(repoRoot, path)` (file: `git hash-object`; dir: dir digest over `git ls-files -co --exclude-standard`), `shaAt(repoRoot, rev, path)` (file: `git rev-parse rev:path`; dir: digest over `git ls-tree -r rev -- path`), `blobReachable(repoRoot, sha)`.
- **`freshness.mjs`.** Branch per note: blob-pinned → compare `currentSha` to pin; legacy → current code path. Count legacy notes; emit the one migration warning. Mixed note → fail. `noteSources` strips `@sha`.
- **`repin-window.mjs`.** `noteWindow` for blob pins: inside iff every stale source has `shaAt(base, path) === pin`.
- **`scripts/repin.mjs`.** One-arg form writes current shas. Two-arg legacy form unchanged.
- **`planFreshness`.** Blob-pinned stale file sources: `git diff <pin> <current-blob>` via `git diff --no-index`-free plumbing (`git diff <pinblob> <headblob>`); unreachable blob or dir source → REVIEW.
- **`grounding-wiki/scripts/migrate-pins.mjs` (new).** Per R4.
- **`scripts/run-gates.mjs`.** Shallow-clone problem only when the corpus still has legacy pins.
- **`explainer/gates/check.mjs`.** Inline copy of the blob comparison (no cross-plugin import).
- **Prose.** Files listed in spec R9, plus wiki-build/wiki-update/bootstrap SKILL.md per R8.
- **Repo.** Migrate `docs/wiki`; `backlog config set auto_commit false`.
- **Version.** `node scripts/sync-version.mjs 1.2.0`; bump each edited skill's `version:`.
