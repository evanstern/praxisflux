---
name: skill-patterns
description: The shared authoring patterns for praxisflux plugins — phase-separated skills, the gate→work→gate skill shape, planted AGENTS.md, placement models, shared-vs-per-plugin split, and the new-plugin checklist
kind: pattern
sources:
  - docs/skill-patterns.md@706134be74544f0e571c2ecf024ac4a782ed21c8
  - scripts/new-plugin.mjs@e75ec6764c387af57902a6a2044acb2f123d988f
---

# Skill patterns — how praxisflux plugins are authored

praxisflux plugins look alike on purpose: a new plugin that follows the patterns in
`docs/skill-patterns.md` inherits the chassis and composes with the others for free. This
is the leverage doc for authors, paired with [[handoff-protocol]].

## How it works

**Phase separation.** Each skill does one phase and knows nothing about the others; skills
compose only through project files and the gates between phases, never by invoking each
other. Examples: research's EMBED → QUERY → RENDER; educate's teach → author SPEC → (hand
to build) → fold findings → deck.

**The skill shape.** Every phase skill follows the same skeleton: (1) a *precondition
gate* verifying the input state exists — on failure, stop and name the phase that must run
first; (2) do the one phase; (3) an *output gate* verifying what was produced; (4) *hand
off* by telling the user what's now possible next, without doing it.

**Planted AGENTS.md.** A plugin's skills are lazy-loaded, so nothing is always in context.
The installer plants a project `AGENTS.md` carrying the always-on rules (lifecycle,
placement, DoD), plus a thin `CLAUDE.md` pointer (`@AGENTS.md`) so Claude Code loads the
same bytes, using [[installer]] — and never claims success without `verifyPresent`.

**Three placement models.** *Favored home* (educate): a fixed project marked by a child dir
(`topics/`), found with `findRootUpwards(dir, hasChild("topics"))`. *Drop-anywhere*
(research): projects marked by a sentinel (`.research-vault`), found with
`findRootsDownwards` — both from [[project-root]]. *Caller-supplied target* (team-review):
the skill operates on a root the caller names but stores state at the **invoking** project's
root; the rooting rule is inline in §6 — `lib/handoff.mjs`'s `ensureGitignore` may only ever
run at the invoking root, since pointed at the target it would itself be a forbidden write,
and this shape installs nothing (no hook, no AGENTS.md) into its target.

**Shared vs per-plugin.** Shared (`lib/`): plumbing modules plus the HTML base
(`lib/html/base.html`) and the content [[toolkit]]. Per-plugin: domain vocabulary
(lifecycle state names), the knowledge model, and handoff payload schemas. Toolkit modules
are optional enhancers — every skill referencing one must state an inline fallback and
still work without it. Visual output shares the token *schema* and dark-mode contract, and one
suite palette defined in the `praxisflux:tokens` region of `lib/html/base.html` is every
page-building plugin's default; page shells stay per-plugin. A project brand (explainer) and a
custom theme (architecture-explorer) stay possible; type is system font stacks; `--series-*`
colours are for graphics only. explainer has adopted the suite (TASK-0167). architecture-explorer
sites use the palette (spec 083). codebase-to-course has not adopted it yet (TASK-0169); the
course keeps its warm palette and Google Fonts exception until TASK-0169.

**Versioned course chrome (plugin-owned toolkit citizen).** A second kind of shared visual
machinery doesn't fit the copy-into-every-plugin model: chrome that is heavy,
domain-specific, and copied into every *output directory* rather than into sibling plugins
(codebase-to-course's `styles.css`/`main.js`/`_footer.html`/`build.sh`/`validate.mjs`). It
keeps the toolkit spirit — one canonical copy, indexed in `lib/toolkit/README.md` — with a
versioning convention instead of chassis-style distribution: every rendering file opens with a
`chrome v<N>` stamp; the stamp bumps only when the *rendering contract* changes (same
authored markup, different meaning on screen), together with `CHROME_VERSION` in
`validate.mjs`; validation fails unstamped or version-mixed chrome both at course build time
and in the plugin's gate; and `build.sh` refreshes vendored copies from the canonical
`references/` when the plugin is reachable. Vendored copies are build artifacts, never
templates.

**New-plugin checklist** (abridged): a `.claude-plugin/plugin.json` registered in the
marketplace (running `scripts/gen-marketplace.mjs` now registers an unregistered plugin dir,
not just re-syncs — see [[build-and-release]]); skills in the gate→work→gate shape; a planted
`AGENTS.md` (+ `CLAUDE.md` pointer) if it stamps a project; a lifecycle + Stop hook if it enforces one;
`lib/handoff.mjs` if it hands off; tests under `test/` kept green. The paved path is
`scripts/new-plugin.mjs <name> [--with-gate]` (`scaffoldPlugin`): it stamps the drift-gated
surface in one shot — plugin.json in version lockstep, the SKILL.md skeleton with the
frontmatter the bump gate keys on, a vendored copy of repo-root `lib/`, the marketplace entry, and
the README table row (whose enforcement cell reads "Stop hook (advisory)" with
`--with-gate`, "Skill-only: none." without) + install line, rewriting every "<N> plugins"
count claim in README prose to the new catalog count (`updateCountClaims`, mirroring
check-docs' census — digits stay digits, number words stay words) — plus, with
`--with-gate`, the Stop-hook trio (`gates/<name>.mjs` stub resolving no roots,
`scripts/{stop.mjs,gate.sh}`, `hooks/hooks.json`, its Stop command quoting the
`${CLAUDE_PLUGIN_ROOT}` expansion against spaced install paths). The `gate.sh` template is
the canonical text of the shared shim: it
resolves `node` via `command -v` with a login-shell fallback and, when node is missing,
emits a one-time stderr notice (suite-wide sentinel under `TMPDIR`) before exiting 0 —
local Stop hooks stay advisory by design. It refuses to overwrite an existing plugin dir.

## Connections

- [[gates-convention]] — the enforcement half of these patterns (gates/ vs scripts/, lifecycle).
- [[chassis]] — what a conforming plugin inherits as its own vendored `lib/` copy, stamped by [[build-and-release]]'s `scripts/sync-lib.mjs`.
- Applied by every plugin note: [[research-plugin]], [[grounding-wiki-plugin]],
  [[educate-plugin]], [[build-plugin]], [[codebase-to-course-plugin]],
  [[spec-bridge-plugin]], [[pdlc-plugin]], [[team-review-plugin]].

## Operational notes

- Gates and chassis are plugin-hosted, referenced as `${CLAUDE_PLUGIN_ROOT}/…` — never
  copied into a user's project.
- Judgment steps are enforced with evidence + durable residue, never a bare flag (e.g.
  educate's return leg needs both `handoff.foldedIn` in `progress.json` and a
  `## Post-build` section on disk).
- §4 also names the rule that **a ticked `tasks.md` checkbox is status** and can't outrun a
  real project gate: spec-bridge derives Done-eligibility from those boxes, so a host declares
  its gates in `.spec-bridge.json` (`projectGates`) and the bridge blocks a tick standing over a
  red one — with a `redByConstruction` bucket for gates (freshness) legitimately red mid-PR. See
  [[gates-convention]] and [[spec-bridge-plugin]].
- §4's placement corollary (spec 057): a **code-behavior** assertion gates every commit; a
  **repo-STATE** assertion — "this repo's own wiki is fresh", "its own board is honest" — gates
  the **PR**. The test: does the outcome depend on uncommitted work elsewhere in the tree, or
  change with which checkout you run it from? Per-commit placement blocks every commit until
  work doctrine sequences last has landed, which trains `--no-verify` and amplifies one red gate
  into ~50 findings.
