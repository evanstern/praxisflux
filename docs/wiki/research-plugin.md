---
name: research-plugin
description: The research plugin — a three-phase thinking-vault pipeline (EMBED, QUERY, RENDER) with drop-anywhere vault detection, per-phase gates, and a self-containment Stop hook.
kind: component
sources:
  - research/.claude-plugin/plugin.json@8a137fd6c6b912ca8851e8972057a64e8908021c
  - research/skills/research-vault/SKILL.md@0afc3f9ec9959df8f915a4abbae139050e0d830a
  - research/skills/analyze-vault/SKILL.md@21dfe778d9e636b65a2ba709f3e22d141dd3bc96
  - research/skills/vault-artifact/SKILL.md@9b39e43c091b0d4499716af05786a847ab141085
  - research/skills/vault-artifact/references/artifact-layer.md@069745c2b865f333742c1e2d2432d907740fd9a6
  - research/gates/branch.mjs@2b9a189c7dc5b26ca2547a7c8d08997b71e00054
  - research/gates/analysis.mjs@9c6f3ee0aa53fc304cfaadc25c8513fe6b371325
  - research/gates/artifact.mjs@263460ba65fa0802dbdb9e46b4c81476be8f7b21
  - research/gates/vault.mjs@de3122b165f176694d086fc9a2fd7763548debff
  - research/gates/cli.mjs@c1fa9ca58e06c415dfad46ed2b405a3e41b00b0c
  - research/hooks/hooks.json@0fa8ec892b80c0ff8d1f1b04bff342690354504e
  - research/scripts/gate.sh@0d96890f174e18396c2680d5425c5da4de02d74f
  - research/scripts/stop.mjs@40ed3fa235f3971450dd28aa4a02e63fef7187a3
---

# Research plugin

The `research` plugin (lockstep with the marketplace version) turns research requests into Obsidian-style Markdown "thinking
vaults": isolated, grounded, interlinked topic branches. Its defining discipline is separating
*gathering* knowledge from *judging* it, enforced by a three-phase pipeline of skills that know
nothing about each other and compose only through the vault's files and gates.

## How it works

**Phase split.** `research-vault` (EMBED) gathers cited facts into `<Topic>/_grounding.md`
(`type: source`) plus neutral notes and a MOC — no verdicts. `analyze-vault` (QUERY) reasons
across an existing branch and writes an opinionated `Analysis-<Slug>.md` (`type: analysis`)
with a verdict, reasoning, tradeoffs, and a Basis citing the corpus. `vault-artifact` (RENDER)
optionally turns one analysis into a self-contained, theme-aware HTML briefing
(`<slug>-briefing.html`), built per `references/artifact-layer.md` on the shared
`lib/html/base.html` foundation, verdict first, every number traced to the branch. A briefing takes
every colour from the suite tokens (series tokens for graphics only, never text) and the
`--serif`/`--sans`/`--mono` stacks; the usage rules are `lib/toolkit/praxis-design.md`, with an
inline fallback. Each phase
opens by running the previous phase's gate as a precondition and refuses to do the earlier
phase's work itself.

**Drop-anywhere placement.** A vault can live in any folder; it is marked by an empty
`.research-vault` sentinel file at its root, which is what the Stop hook detects. A vault is
recognized by an `AGENTS.md` (or legacy `CLAUDE.md`) plus `Home.md`/`_templates/`. On
bootstrap, `research-vault` plants `templates/AGENTS.md` (the vault orchestrator) plus a
thin `@AGENTS.md` pointer in `CLAUDE.md`, `Home.md` (the trunk), and `_templates/` (moc,
note, grounding, analysis). Gates stay plugin-hosted in
`${CLAUDE_PLUGIN_ROOT}/gates/` — never copied per vault.

**Gates** (`research/gates/`, entered via `cli.mjs branch|analysis|artifact`):
- `branch.mjs` `validateBranch` — MOC named `<Branch>.md` with `type: moc`; a `_grounding*`
  file with `type: source`; every note has `title` and a type in `KNOWN_TYPES`
  (`moc|note|source|analysis`, from `vault.mjs`); isolation — every `[[wikilink]]` resolves to
  an in-branch name (`localNames`, which includes aliases via `namesFor`); orphan notes warn.
- `analysis.mjs` `validateAnalysis` — at least one `type: analysis` note exists; each must cite
  the corpus (a link to `[[_grounding]]`/a note, or a Basis/Grounding/Evidence/Sources heading
  matched by `BASIS_RE`) and keep links in-branch.
- `artifact.mjs` `validateArtifact` — reads an HTML file into the shared `lib/selfcontained.mjs`
  `checkHtml` (external loads fail; missing theme handling or data table warn).
- `cli.mjs` prints warns, exits 1 on any fail, 2 on usage error.

**Stop hook.** `hooks.json` wires a `Stop` hook (matcher `*`) to `scripts/gate.sh`, a shim that
execs `scripts/stop.mjs` — resolving `node` via `command -v` with a login-shell fallback;
when node is unavailable it emits a one-time stderr notice (suite-wide `TMPDIR` sentinel)
and still exits 0, so the gate never blocks Stop over a missing runtime. That script runs `runStopHook` from `lib/gate-runner.mjs` with one
gate: find vault roots downwards from cwd via `findRootsDownwards(startDir, hasChild(".research-vault"))`
from `lib/project-root.mjs`, then check every `.html` under each vault (depth ≤ 8, skipping
dotfiles and `node_modules`) with `validateArtifact`. Only self-containment blocks Stop — the
branch/analysis gates are phase gates, since a half-built branch mid-research is normal.

## Connections

Vault branches are a corpus in the sense of [[grounded-corpus-spec]] (grounding + isolation,
though pinned to sources rather than commits). Skills follow [[skill-patterns]]; gates follow
[[gates-convention]] and build on [[markdown-module]] (`parseFrontmatter`, `extractWikilinks`,
`namesFor`); the artifact gate wraps [[selfcontained-verifier]]; the Stop hook rides
[[gate-runner]] and [[project-root]]. Briefings draw pedagogy and SVG rules from [[toolkit]]
and the base page contract from the [[chassis]]. Packaged by [[build-and-release]].

## Operational notes

Gate commands: `node ${CLAUDE_PLUGIN_ROOT}/gates/cli.mjs branch <vault> [Branch]`, `analysis
<vault> <Branch>`, `artifact <file.html>`. The Stop hook honors `stop_hook_active` (via the
gate-runner) and is a no-op when no `.research-vault` sentinel is found, so it coexists with
educate's Stop hook. `research-vault`'s grounding pass prefers the `deep-research` skill but
must fall back to a direct WebSearch fan-out (6–10 parallel searches) on internal errors.
