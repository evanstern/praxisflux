---
name: grounding-wiki-plugin
description: The grounding-wiki plugin — builds and maintains a code-grounded corpus at docs/wiki in a target repo, with notes pinned to commits, a git-based freshness gate (scope full or pr, fan-out warning) that also enforces the corpus-spec v2 token budgets (capsule/body size, CAPSULES.md currency), and a generator for the CAPSULES.md capsule rollup.
kind: component
sources:
  - grounding-wiki/.claude-plugin/plugin.json@96042c8178d2b24e9af12b7ecd9b606097a202fc
  - grounding-wiki/skills/wiki-build/SKILL.md@8c56cff371c7a9ae979c952d8e2e38894995ec1d
  - grounding-wiki/skills/wiki-update/SKILL.md@d5669a15a1db20e126e7b33de551a8dc9ab4393c
  - grounding-wiki/gates/freshness.mjs@612f1245921ce2e60ffcf114860b9bae800992b8
  - grounding-wiki/gates/capsules.mjs@8e6260051c3bb1eac6dbe8d063fd503b54dd90ec
  - grounding-wiki/gates/cli.mjs@da715140134f12f728337e11fc88652b3c6d0530
  - grounding-wiki/scripts/capsules.mjs@ba95a08d0abba8555a7674d569fad66ac6e0d65e
  - grounding-wiki/scripts/repin.mjs@62da6950c2ed08fe419473a0975381e87c59bec7
  - grounding-wiki/scripts/triage-offload.mjs@9592a5ec73fb78973bb8151b27cf7ba8639c2507
  - grounding-wiki/templates/note.md@e1a8ff2978911cc3b4bddc04b8cbf4c59bcc13a5
---

# Grounding-wiki plugin

The `grounding-wiki` plugin (lockstep with the marketplace version) builds and maintains a **code-grounded corpus** at
`docs/wiki/` in a target repo: one Markdown note per concept or component, each pinned to the
commit it was verified against and listing the source files whose change invalidates it. Two
skills split the lifecycle — `wiki-build` generates the corpus, `wiki-update` refreshes it in
place — and one read-only gate decides staleness from git history and enforces the
corpus-spec v2 token budgets. A generator (`scripts/capsules.mjs`) owns the corpus's
`CAPSULES.md` capsule rollup.

## How it works

**Note shape** (`grounding-wiki/templates/note.md`): frontmatter `name` (kebab-case, matches
filename), `description` (used for relevance during recall), `kind`
(component|concept|pipeline|pattern), a `sources:` YAML block list of repo-relative paths, and
`verified_against:` (a full commit hash), then Title / How it works / Connections /
Operational notes sections.

**Build vs update routing.** `wiki-build` pins the pass to `git rev-parse HEAD`, but if
`docs/wiki/INDEX.md` already exists it stops — that is an update job for `wiki-update`.
Build writes `INDEX.md` first (grouped one-liners doubling as the plan), then an `overview`
note, then the rest (code read first; paths and symbols, never line numbers), then generates `CAPSULES.md` — every build pass ends
with `scripts/capsules.mjs`, and note authoring carries the v2 budgets (capsule ≤500 chars
written for routing, body ≤8,000 chars with summary-style splits, `size_budget_exempt:
<reason>` for the unsplittable). `wiki-update` starts from the **plan
command** (`gates/cli.mjs plan <repo-root> [corpus-dir]`): silence means "wiki fresh, stop";
"not a corpus" means offer `wiki-build`; otherwise plan splits the stale set into computed
bookkeeping and judgment — **RE-PIN-ONLY** entries (the one provably safe class: every changed
line since the pin is a lockstep version stamp AND the note quotes no semver literal, scanned
on the raw body since notes quote versions in backticks) print runnable
`scripts/repin.mjs <note> <head>` commands, while everything else defaults to
**NEEDS-REVIEW** with a per-file `+/-` work order. Opt-in (`structured-offload.json` present):
`scripts/triage-offload.mjs` (spec 065) first routes each REVIEW entry through the shared
`structured-offload` seam — ROUTE ONLY, never the note's prose — `computed-re-pin` or
`needs-review` plus deciding path; a checked-out `computed-re-pin` re-pins as a
RE-PIN-ONLY line, everything else (incl. fallback) falls into the loop unchanged. No config:
a no-op. For review notes the skill reads the diff (`git diff P..HEAD -- <sources>`),
updates every claim to match current source, then re-pins via `repin.mjs` — the hard rule is
**never bump a pin without reading the diff**, except through RE-PIN-ONLY lines (or a
validated offloaded `computed-re-pin`) whose point is that the diff is proven safe.
`scripts/repin.mjs` is the pin loop's one writer (full 40-char hashes naming a real commit,
probed with `git cat-file -e` before any write; refuses pinless, missing, or out-of-repo
notes); the planner stays read-only. Update passes end by regenerating
`CAPSULES.md` when the corpus has one (a corpus without one predates v2; the skill offers
adoption, noting it flips budget enforcement on).

**Capsule tier** (`gates/capsules.mjs` + `scripts/capsules.mjs`, corpus-spec v2):
`renderCapsules(repoRoot, corpusDir, { commit })` computes `CAPSULES.md` deterministically —
a header naming the generator and the corpus commit it was generated at, then, in `INDEX.md`
order, each note's INDEX line followed by its capsule (its `description:`); on-disk notes
missing from INDEX are appended sorted, INDEX-only reserved names are skipped
(`indexLineTarget` resolves `[[wikilink]]` and `[name](name.md)` list lines). The gate module
stays read-only; `scripts/capsules.mjs <repo-root> [corpus-dir]` (`writeCapsules`) is the one
writer. `checkCapsuleTier` enforces the budgets, keyed on **adoption = CAPSULES.md exists**:
adopted corpora FAIL on a `description:` over `CAPSULE_BUDGET` (500 chars), a body over
`NOTE_BODY_BUDGET` (8,000 chars, measured by `noteBody` below the frontmatter; a
`size_budget_exempt: <reason>` frontmatter key downgrades that one to WARN), and a stale or
hand-edited `CAPSULES.md` — detected by re-rendering at the commit the header names and
byte-comparing, with the regeneration command in the failure. Render and check both
canonicalize the corpus dir (`normalizeCorpusDir`: repo-relative, forward slashes, no
trailing slash), so regenerate-and-compare is invariant to invocation spelling; a pre-normalization header whose only difference is that
spelling degrades to a WARN naming the regeneration command, not a hand-edit failure.
Unadopted corpora get the same checks as WARN-only notices, so v1 corpora stay green until
they adopt.

**Freshness gate** (`gates/freshness.mjs`, `validateFreshness(repoRoot, corpusDir = "docs/wiki", { scope = "full", base, fanoutMax = 2 })`, returning `{ fails, warns, checked, stale }`):
- Missing `INDEX.md` fails as `not a corpus`. Every other `.md` in the dir is checked.
- A note fails if it has no frontmatter, no `verified_against` pin, or a pin that is not a
  known commit (`git cat-file -e <pin>^{commit}`).
- `noteSources` reads inline `[a, b]` arrays (`parseFrontmatter`) and YAML block lists
  (`parseSourcesBlock`) identically.
- A source path absent from the working tree fails the note, naming note + path (`git log`
  over a missing pathspec is silently empty, so a rename would read FRESH forever). `plan`
  surfaces it as a `# problem:`.
- Staleness: `git log --oneline <pin>..HEAD -- <sources>`; any output fails the note as STALE,
  reporting the commit count and first commit. Empty `sources:` only warns ("staleness is
  unverifiable").
- Scope (spec 075, D29): `full` fails every STALE note; `pr` fails only those inside the
  repin window against `base` (`repin-window.mjs` `noteWindow`), warns on inherited drift,
  and fails closed on an unresolvable base. `stale` lists STALE notes under either scope.
- Fan-out: a source in more than `fanoutMax` notes warns; `fanout_exempt:` notes don't count.
- Wikilink resolution: `extractWikilinks(stripCode(text))` targets that are not sibling note
  names produce warnings, not failures.
- `INDEX.md` and the generated `CAPSULES.md` are never checked as notes (`noteFiles`), and
  every run ends by merging `checkCapsuleTier`'s budget fails/warns (above) into its result.

`gates/cli.mjs` exposes two subcommands — `freshness <repo-root> [corpus-dir]` (warns, exit 1
on any failing note, 2 on usage error) and `plan <repo-root> [corpus-dir]` (`planFreshness` +
the pure `classifyNote`; prints nothing on a fresh corpus, `# problem:` lines and exit 1 on
structural failures like unknown pins). The gates never write to disk — emitted edits run
through `scripts/repin.mjs`.

## Connections

The corpus format the plugin produces and enforces is [[grounded-corpus-spec]], incl. its v2
capsule tier and size budget; this repo's `docs/wiki/` is an adopted instance. Downstream,
[[codebase-to-course-plugin]] grounds courses on it and [[educate-plugin]] lessons draw on it. Skills follow
[[skill-patterns]]; the gate follows [[gates-convention]] and builds on [[markdown-module]]
(`parseFrontmatter`, `stripCode`, `extractWikilinks`). Packaged with the [[chassis]] by
[[build-and-release]].

## Operational notes

Gate command: `node ${CLAUDE_PLUGIN_ROOT}/gates/cli.mjs freshness <repo-root> [corpus-dir]`,
corpus dir defaulting to `docs/wiki`. The target must be a git repo (staleness is computed with
git plumbing run in `repoRoot`). Both skills offer, never assume, wiring it as a Stop/pre-commit
hook or CI pre-merge check.
Recommended refresh commits pair the wiki with the code change that staled it:
`wiki: re-verify <notes> against <short-hash>`.
