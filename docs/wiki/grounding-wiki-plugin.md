---
name: grounding-wiki-plugin
description: The grounding-wiki plugin — builds and maintains a code-grounded corpus at docs/wiki in a target repo, with notes pinned to blob (content) shas, a git-based freshness gate (scope full or pr, fan-out warning) that also enforces the corpus-spec v2 token budgets (capsule/body size, CAPSULES.md currency), legacy-commit-pin migration, and a generator for the CAPSULES.md capsule rollup.
kind: component
sources:
  - grounding-wiki/.claude-plugin/plugin.json@fc1a4adc5f6582d113a1db2fb7f1cafd540f704a
  - grounding-wiki/skills/wiki-build/SKILL.md@c947f40a66b649b5b7eaa2892762486a50b72cb7
  - grounding-wiki/skills/wiki-update/SKILL.md@f45fe46a5cdc74ce253f71ed4df9f438e7f53eef
  - grounding-wiki/gates/freshness.mjs@b4ef820f249f2e05107b0cc3060f07df875d257e
  - grounding-wiki/gates/pins.mjs@e59abb1135be305674c6b17b7a0fb92c077c6a0d
  - grounding-wiki/gates/repin-window.mjs@f8313f92a45a1bcd30c5fe7febaa949b69966bc9
  - grounding-wiki/gates/capsules.mjs@8e6260051c3bb1eac6dbe8d063fd503b54dd90ec
  - grounding-wiki/gates/cli.mjs@eccd5e9cac9d30a3416464921369ec2970a77caf
  - grounding-wiki/scripts/capsules.mjs@ba95a08d0abba8555a7674d569fad66ac6e0d65e
  - grounding-wiki/scripts/repin.mjs@8dc1739591ca7aeed4bbb4c531472fcd0508841f
  - grounding-wiki/scripts/migrate-pins.mjs@3224291bc2a25b74c9b6e522e0fd0f830202e08e
  - grounding-wiki/scripts/triage-offload.mjs@9592a5ec73fb78973bb8151b27cf7ba8639c2507
  - grounding-wiki/templates/note.md@a609fca088f1092114c7a8b8b3fffd9137dd9d0c
---

# Grounding-wiki plugin

The `grounding-wiki` plugin (lockstep with the marketplace version) builds and maintains a
**code-grounded corpus** at `docs/wiki/` in a target repo: one Markdown note per concept or
component, each `sources:` entry pinned to that path's **blob (content) sha** — not a
commit — listing the source files whose change invalidates it. A blob pin names content, so
it survives a squash merge or a shallow clone; the legacy form (`verified_against: <commit>`
plus bare paths) is still read but no longer written, and `scripts/migrate-pins.mjs`
converts it. Two skills split the lifecycle — `wiki-build` generates the corpus,
`wiki-update` refreshes it in place — and one read-only gate decides staleness from pin
comparisons (or, for a legacy note, git history) and enforces the corpus-spec v2 token
budgets. A generator (`scripts/capsules.mjs`) owns the corpus's `CAPSULES.md` rollup.

## How it works

**Note shape** (`grounding-wiki/templates/note.md`): frontmatter `name` (kebab-case, matches
filename), `description`, `kind` (component|concept|pipeline|pattern), and a `sources:`
YAML block list of `path@<blob sha>` entries (a directory pins a **dir digest**: sha1 over
`<blob> <path>\n` for every file inside, sorted by path) — no `verified_against:` key —
then Title / How it works / Connections / Operational notes. `gates/pins.mjs` is the shared
blob-pin module: `parsePinnedSource` splits `path@sha` from a bare legacy path;
`classifyPins` sorts raw sources into `blob`/`legacy`/`mixed` (malformed)/`none`;
`currentSha`/`shaAt` compute content sha in the tree or at a rev; `blobReachable` checks the
object store.

**Build vs update routing.** `wiki-build` writes bare paths while drafting a note, then
stamps every source to its current blob sha with one-arg `repin.mjs <note-path>` once
written; if `docs/wiki/INDEX.md` already exists it stops (an update job for `wiki-update`),
and if the corpus already has notes it first runs `migrate-pins.mjs --check`, offering to
migrate legacy ones before writing. Build writes `INDEX.md` first, then an `overview` note,
then the rest (code read first; paths and symbols, never line numbers), then generates
`CAPSULES.md` — every pass carries the v2 budgets (capsule ≤500 chars, body ≤8,000 chars,
`size_budget_exempt: <reason>` for the unsplittable). `wiki-update` checks
`migrate-pins.mjs --check` first, then starts from the **plan command**
(`gates/cli.mjs plan <repo-root> [corpus-dir]`): silence means "wiki fresh, stop"; "not a
corpus" means offer `wiki-build`; otherwise plan splits the stale set into computed
bookkeeping and judgment. For a blob-pinned note, plan diffs each stale source's pinned
blob against the working-tree file (committed or not) when reachable; an undiffable change (unreachable pin, or a
changed directory, whose "sha" has no single object) goes straight to NEEDS-REVIEW.
**RE-PIN-ONLY** entries (every changed line a lockstep version stamp, note quotes no semver
literal) print a runnable `scripts/repin.mjs <note>` line — one-arg blob, `<note> <head>`
legacy — while everything else defaults to **NEEDS-REVIEW** with a per-file `+/-` work
order. Opt-in (`structured-offload.json` present): `scripts/triage-offload.mjs` (spec 065)
routes each REVIEW entry through the shared `structured-offload` seam first — ROUTE ONLY,
never the note's prose — a checked-out `computed-re-pin` re-pins as a RE-PIN-ONLY line,
everything else falls into the loop unchanged; no config is a no-op. For review notes the
skill reads the diff (`git diff <pinned blob> -- <path>`, or `git diff P..HEAD -- <sources>` for legacy),
updates every claim to match current source, then re-pins — **never bump a pin without
reading the diff**, except through RE-PIN-ONLY lines or a validated offloaded
`computed-re-pin`. `scripts/repin.mjs` is the pin loop's one writer: one-arg rewrites every
source to its current blob sha (refusing a sourceless note, or a source missing from the
working tree); two-arg legacy sets `verified_against` to a full 40-char hash naming a real
commit, probed with `git cat-file -e` first; the planner stays read-only. Update passes end
by regenerating `CAPSULES.md` when the corpus has one (a corpus without one predates v2;
the skill offers adoption, flipping budget enforcement on).

**Capsule tier** (`gates/capsules.mjs` + `scripts/capsules.mjs`, corpus-spec v2):
`renderCapsules(repoRoot, corpusDir, { commit })` computes `CAPSULES.md` deterministically —
a header naming the generator and the corpus commit, then, in `INDEX.md` order, each note's
INDEX line followed by its capsule (`description:`); on-disk notes missing from INDEX are
appended sorted, INDEX-only reserved names skipped. The gate module stays read-only;
`scripts/capsules.mjs <repo-root> [corpus-dir]` (`writeCapsules`) is the one writer.
`checkCapsuleTier` enforces the budgets, keyed on **adoption = CAPSULES.md exists**: adopted
corpora FAIL on a `description:` over `CAPSULE_BUDGET` (500 chars), a body over
`NOTE_BODY_BUDGET` (8,000 chars; `size_budget_exempt: <reason>` downgrades that one to WARN),
and a stale or hand-edited `CAPSULES.md` (re-rendered at the header's commit and
byte-compared, regeneration command in the failure). Unadopted corpora get the same checks
as WARN-only notices.

**Freshness gate** (`gates/freshness.mjs`, `validateFreshness(repoRoot, corpusDir = "docs/wiki", { scope = "full", base, fanoutMax = 2 })`, returning `{ fails, warns, checked, stale }`):
- Missing `INDEX.md` fails as `not a corpus`. Every other `.md` in the dir is checked.
- `rawNoteSources`/`classifyPins` sort each note's `sources:` into `blob`/`legacy`/`mixed`
  (malformed)/`none`.
- A **blob-pinned** note fails when a source is missing, or STALE when `currentSha`
  disagrees with the pin — no commit history read, so squash-merge- and shallow-clone-safe.
  A **legacy** note fails with no `verified_against` pin, or an unknown-commit pin, and goes
  STALE on any `git log --oneline <pin>..HEAD -- <sources>` output; empty `sources:` only
  warns. The gate warns once, naming `migrate-pins.mjs`, when legacy notes remain.
- Scope (spec 075, D29): `full` fails every STALE note; `pr` fails only those inside the
  repin window against `base` (`legacyWindow`/`blobWindow` in `repin-window.mjs` — inside
  iff the stale content at `base` still matches the pin, fails closed if unresolvable),
  warning on inherited drift.
- Fan-out: a source in more than `fanoutMax` notes warns; `fanout_exempt:` notes don't count.
  Wikilinks not resolving to a sibling note warn, not fail.
- `INDEX.md`/`CAPSULES.md` are never checked as notes; every run merges `checkCapsuleTier`'s
  budget fails/warns into its result.

`gates/cli.mjs` exposes `freshness <repo-root> [corpus-dir]` (exit 1 on any failing note, 2
on usage error) and `plan <repo-root> [corpus-dir]` (prints nothing on a fresh corpus,
`# problem:` lines and exit 1 on structural failures). A blob-pinned entry's `plan` output
omits the pin label and its RE-PIN-ONLY line carries no `<head>` arg. The gates never write
to disk — emitted edits run through `scripts/repin.mjs`.

## Connections

The corpus format the plugin produces and enforces is [[grounded-corpus-spec]], incl. its v2
capsule tier and size budget; this repo's `docs/wiki/` is an adopted instance. Downstream,
[[codebase-to-course-plugin]] and [[educate-plugin]] draw on it. Skills follow
[[skill-patterns]]; the gate follows [[gates-convention]] and builds on [[markdown-module]]
(`parseFrontmatter`, `stripCode`, `extractWikilinks`). Packaged with the [[chassis]] by
[[build-and-release]].

## Operational notes

Gate command: `node ${CLAUDE_PLUGIN_ROOT}/gates/cli.mjs freshness <repo-root> [corpus-dir]`,
corpus dir defaulting to `docs/wiki`. The target must be a git repo. Both skills offer,
never assume, wiring it as a Stop/pre-commit hook or CI pre-merge check. Recommended refresh
commits pair the wiki with the code change that staled it: `wiki: re-verify <notes> against
<short-hash>`.
