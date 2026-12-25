# Authoring praxisflux plugins — the shared patterns

praxisflux plugins look alike on purpose. A new plugin (or skill) that follows these patterns inherits
the chassis and composes with the others for free. This is the leverage doc; pair it with
[`handoff-protocol.md`](./handoff-protocol.md).

## 1. Phase-separated skills that compose through files, not calls

Each skill does **one phase** and knows nothing about the others. They compose only through the
files in the project and the **gates** between phases — never by one skill invoking another. This
keeps the boundary between *gathering*, *judging*, *implementing*, and *rendering* honest, and lets
any phase be run, skipped, or replaced on its own.

- research: EMBED (`research-vault`) → QUERY (`analyze-vault`) → RENDER (`vault-artifact`).
- educate: teach → author SPEC → (hand to build) → fold findings → deck.

## 2. The skill shape: precondition gate → work → output gate

Every phase skill has the same skeleton:

1. **Precondition gate** — verify the input state exists (e.g. analyze requires a valid branch).
   If it fails, stop and name the phase that must run first; don't do that phase's job here.
2. **Do the one phase.**
3. **Output gate** — verify what you produced before handing off (e.g. an artifact is
   self-contained). Fix failures before declaring done.
4. **Handing off** — tell the user what's now possible next (the next phase), without doing it.

## 3. Plant a project `AGENTS.md`, with a `CLAUDE.md` pointer (a plugin has no always-on slot)

A plugin's skills are lazy-loaded; nothing of it is always in context. So the installer **plants a
project `AGENTS.md`** that carries the always-on rules (lifecycle, placement, DoD), plus a thin
`CLAUDE.md` pointer (`@AGENTS.md`) so Claude Code loads the same bytes. Use
`lib/installer.mjs` (`copyDir` is dotfile-safe; `installMode` picks fresh vs. idempotent update;
`ensureGitignore` adds `.handoff/`). Never claim success without verifying the files on disk
(`verifyPresent`).

## 4. Gates enforce "a status can't exceed the artifacts that prove it"

Model the plugin's lifecycle with `lib/lifecycle.mjs`: declare ordered states, an artifact→filename
map, and which artifacts each state requires. The engine derives the map from disk and flags any
item whose declared status outruns its evidence. A **Stop hook** (`lib/gate-runner.mjs`) makes it
binding; it honors `stop_hook_active` and is a **no-op when the gate resolves no roots**, so it
never fires outside its own project type. Each plugin ships its own hook → gates compose additively
across installed plugins.

Enforce judgment steps with **evidence + durable residue**, never a bare flag: educate's return leg
needs both `handoff.foldedIn` in `progress.json` *and* a `## Post-build` section on disk.

**A ticked checkbox is status too — it can't outrun a real gate.** spec-bridge derives a linked
card's status (and its Done-eligibility) from `tasks.md`'s checkboxes, so a *ticked box IS a status
claim* and the same rule binds it: a box may not claim greenness a project gate would deny. The
field case that carded this (2026-08-01, spec 048 phases 1-2): a dispatched implementer reported
`node --test — 254 pass, 0 fail` and ticked its "node --test green" box while four wiki notes were
staled and the freshness gate was red; nothing caught it, and the next phase re-ran the suite to
find a failure the tick had claimed away. The fix is **data, not prose** — a host declares its gates
in `.spec-bridge.json` (`projectGates`), and spec-bridge's gate runs them so a tick can't stand over
a red one (see [[spec-bridge-plugin]] and its README for the config). Two buckets keep phased work
honest without nagging: `required` gates must be green before a spec reaches Done-eligible;
`redByConstruction` gates (the freshness gate between a source edit and its re-pin commit) MAY be
red mid-PR — legitimately, since re-pinning only after the source commit is *correct* sequencing —
and are enforced again once every box, the re-pin box included, is ticked.

*Advisory vs. blocking, reconciled (don't re-derive this).* `AGENTS.md` calls Stop hooks
*advisory*, yet this check **blocks**. Not a contradiction: "advisory" describes the hook's
*optionality* — it may not be installed locally, and CI is what *guarantees* enforcement — not a
promise it never blocks. `checkBridge` already blocks through the Stop hook today (an `exceeds`
verdict exits 2); the project-gate check adopts that exact posture — blocking where the hook is
present, guaranteed only in CI. The cost of running real commands is contained the same way the
rule is scoped: the Stop hook executes declared gates *only* when a linked spec is Done-eligible
(the one bounded moment the answer changes an outcome — `node --test` here is ~5.7s, far too dear
to pay every turn), and an explicit `cli.mjs verify` verb covers the mid-PR case for the sweep loop
and CI.

*Repo-STATE self-checks gate the PR, never an intermediate action.* The rule above has a
placement corollary that is easy to get wrong, because a repo-state check is usually *written*
as a test. **A code-behavior assertion** — what a function does, given inputs it constructs —
belongs in `node --test` and gates every commit. **A repo-STATE assertion** — a claim about
*this checkout's* end state, like "this repo's own wiki is fresh" or "this repo's board is
honest" — belongs at **pre-push / CI / PR head**, and must not sit in the per-commit path.

The distinguishing question is mechanical, not a judgment call: **does this assertion's
outcome depend on uncommitted or in-progress work elsewhere in the tree?** A second tell: if
the answer changes depending on *which checkout you run it from* — root vs. a task worktree —
it is repo-state, because a test of code does not care where it runs.

Why placement is load-bearing rather than tidy: mid-PR, a repo-state check is
**red by construction** for the same reason `redByConstruction` gates are — the re-pin
legitimately follows the source commit, and a claimed card legitimately precedes its merged
spec dir. A per-commit check that cannot be satisfied blocks every subsequent commit until the
work doctrine says comes *last* has landed. The observed consequences, both field cases:

- **It trains the bypass.** `--no-verify` becomes routine, and a bypassed gate reports green
  while proving nothing (2026-08-02, TASK-100/TASK-93: `254 pass, 0 fail` reported and a box
  ticked while four notes were stale and the gate was red).
- **It amplifies.** One red repo-state gate re-reports itself once per Done-eligible spec
  through the project-gate check above — ~50 findings from a single status flip
  (2026-08-27, TASK-102), burying any real finding among them.

So: keep `node --test` testing code; run the repo's self-checks where end-state invariants
belong. praxisflux's own live at `node scripts/run-gates.mjs --gates spec-bridge,wiki-freshness
--path .` plus the matching CI steps.

## 5. Gates and the chassis are plugin-hosted, never copied per-project

Scripts live once in the plugin and are referenced as `${CLAUDE_PLUGIN_ROOT}/…`; each plugin
carries a real, committed copy of repo-root `lib/`, stamped by `scripts/sync-lib.mjs` — edit
`lib/` then run it to re-stamp every plugin's copy (`--check` fails the suite on drift). Don't
copy gates into the user's project — one canonical, updatable copy per plugin.

**Directory convention (uniform across plugins):**
- **`<plugin>/gates/`** — the read-only verification logic (the "is this valid?" checkers) and any
  skill-invoked gate CLI. **gates/ never writes to disk.** (research: `branch/analysis/artifact.mjs`
  + `cli.mjs`; educate: `dod.mjs`.)
- **`<plugin>/scripts/`** — operational entrypoints only: the Stop-hook shim (`gate.sh`) + entry
  (`stop.mjs`), and any *state-mutating* tracker CLI (educate's `progress.mjs`, which writes the
  derived artifacts map on `--sync`).
- Build/release/version tooling is **repo-level** (`scripts/build.mjs`, `sync-version.mjs`,
  `gen-marketplace.mjs`) — a plugin does not carry its own `package.json` or self-build.

## 6. Three placement models

- **Favored home** (educate): a fixed project marked by a child dir (`topics/`). Find it with
  `findRootUpwards(dir, hasChild("topics"))`.
- **Drop-anywhere** (research): a project can live in any folder, marked by an unambiguous
  **sentinel** (`.research-vault`). Find all of them with `findRootsDownwards(dir, hasChild(sentinel))`.
- **Caller-supplied target** (team-review): the skill *operates on* a root the caller names (the
  repo under review) but *stores state at the invoking project's root* — the target is someone
  else's project and must stay untouched. **Rooting rule:** `lib/handoff.mjs` (`ensureHandoffDir`
  → `ensureGitignore`) writes to whatever root it is given, so it may only ever be rooted at the
  **invoking** root; pointed at the caller-supplied target it would itself be the forbidden write.
  Same rule for any planted hook or AGENTS.md — this shape installs nothing into its target.

## 7. Shared chassis vs. per-plugin

**Shared** (`lib/`): project-root, gate-runner, markdown, selfcontained, lifecycle, installer,
dates, template, handoff; plus the HTML base (`lib/html/base.html`) and the content toolkit
(`lib/toolkit/`, §8). **Per-plugin**: the domain vocabulary (lifecycle state names), the knowledge
model, and handoff **payload** schemas. Shared plumbing, domain-specific content — with the
toolkit as the one deliberate exception: content shared because the plugins teach with the same
tools.

## 8. Shared content modules — the toolkit (`lib/toolkit/`)

Where the rest of `lib/` is shared *plumbing* (code that gates and scripts import), `lib/toolkit/`
is shared *content*: educational methods and visual tools a skill reads while authoring a deck,
course, or briefing — tooltip snippets, pedagogy principles, diagram idioms. One canonical copy
serves every plugin, and single-owner tools become borrowable by siblings.

**Distribution.** Toolkit modules ship exactly like the chassis: each plugin carries its own
vendored copy of `lib/` (including `lib/toolkit/`), stamped by `scripts/sync-lib.mjs`, so every
installed plugin is self-contained and stays independently installable. There is no runtime
cross-plugin lookup.

**Referencing.** Skill prose and templates point at modules as
`${CLAUDE_PLUGIN_ROOT}/lib/toolkit/<module>.md`. Gate code never imports from `toolkit/` —
if something needs to be *executed or verified*, it belongs in `lib/` proper (like
`selfcontained.mjs`), not the toolkit.

**Graceful degradation (hard rule).** A toolkit module is an optional enhancer. Every skill that
references one must state a one-line inline fallback and still function when the module is absent
(e.g. a hand-copied skill without `lib/`): *"Gloss jargon with the toolkit tooltip module; if it's
missing, define terms in parentheses on first use."* A skill that breaks without the toolkit has
made it plumbing — move that part into `lib/` proper or inline it.

**Design policy: one suite palette.** All visual output uses the same dark-mode contract: light
default; dark via both `@media (prefers-color-scheme: dark)` and `:root[data-theme=…]`; an
auto→light→dark toggle. The praxis design system defines one suite palette, once, in the
`praxisflux:tokens` region of `lib/html/base.html`. Every page-building plugin uses that palette as
its default.

- **Token names.** The bare names (`--bg`, `--card`, `--ink`, …) are the canonical schema. explainer
  (`--ex-*`) and codebase-to-course (`--color-*`) keep their own names and map them to suite values.
- **Overrides.** A project brand (explainer) and a custom theme (architecture-explorer) stay
  possible.
- **Type.** Pages use system font stacks only (`--serif`, `--sans`, `--mono`).
- **Series colours.** `--series-1` … `--series-5` are for graphics only: bars, lines and fills. They
  are never text colours.
- **Mark and stamp.** The five-segment ring and the stamp line live in `lib/html/base.html`, in the
  regions `praxisflux:mark-css`, `praxisflux:mark`, `praxisflux:stamp-css` and `praxisflux:stamp`.
  The mark markup sits inside the stamp markup.

To change a suite value or a stamped region:

1. Edit the region in `lib/html/base.html`.
2. Run `node scripts/sync-shared.mjs`.
3. Run `node scripts/sync-lib.mjs`.
4. Run `node --test`. `test/design-tokens.test.mjs` checks the contrast pairs.

The usage rules are in [`lib/toolkit/praxis-design.md`](../lib/toolkit/praxis-design.md). The
decision and its rejected options are in
[`docs/decisions/task-0165-praxis-design-system.md`](./decisions/task-0165-praxis-design-system.md).

**Adoption status.** The educate deck template and research `vault-artifact` pages use the suite
palette. explainer has adopted it. architecture-explorer and codebase-to-course have **not** adopted it yet.
TASK-0167 (explainer, done), TASK-0168 (architecture-explorer) and TASK-0169 (codebase-to-course) do that.
Until then, codebase-to-course keeps its warm palette and its documented Google Fonts exception;
TASK-0169 removes the exception.

Toolkit snippets are written against the token names only, so they inherit whichever palette the
consuming page defines. HTML page *shells* remain per-plugin — the earlier decision
(docs/design-inputs/codebase-to-course-plugin.md) not to fold the course's `_base.html` into
`lib/html/base.html` stands; what's shared is the token schema, the default palette and the content
modules, not the page skeleton.

**Versioned course chrome (plugin-owned toolkit citizen).** A second kind of shared visual
machinery doesn't fit the copy-into-every-plugin model: codebase-to-course's course chrome
(`styles.css`, `main.js`, `_footer.html`, `build.sh`, `validate.mjs`) is heavy, domain-specific,
and copied into every *course output directory* rather than into sibling plugins. It follows the
toolkit spirit — one canonical copy, indexed in `lib/toolkit/README.md` — with a versioning
convention instead of chassis-style distribution:

- **Stamp:** every rendering file opens with `chrome v<N> — <engine name>` in its header
  comment. No stamp = v1 (the retired pre-inline renderer, which predates stamping).
- **Bump rule:** bump `<N>` only when the *rendering contract* changes — when the same authored
  markup means something different on screen (v1 side-by-side → v2 comments-on-top). Pure fixes
  and additions don't bump. Bump the stamp in every chrome file **and** `CHROME_VERSION` in
  `validate.mjs` together, and add an upgrade note to the plugin's gotchas.md.
- **Enforcement:** `validate.mjs` ships inside each course and fails unstamped or version-mixed
  chrome at build time; the plugin's course gate repeats the check with the *plugin's* current
  version, so a fossilized course can't pass its gate.
- **Refresh:** `build.sh` re-copies the chrome from the canonical `references/` whenever
  `CLAUDE_PLUGIN_ROOT` (in-session) or `C2C_REFERENCES` (manual override) resolves; standalone
  builds fall back to the vendored copies. Vendored copies are build artifacts, never
  templates — a new course always copies from the plugin's `references/`, never from an
  existing course.

Module index: [`lib/toolkit/README.md`](../lib/toolkit/README.md).

## New-plugin checklist

**The paved path: `node scripts/new-plugin.mjs <name> [--with-gate]`.** It stamps items 1–2
(and, with `--with-gate`, the Stop-hook trio of item 4) in one shot — plugin.json in version
lockstep with the marketplace, the SKILL.md skeleton in the gate→work→gate shape with the
frontmatter the bump gate keys on, a vendored copy of repo-root `lib/`, the marketplace entry,
and the README table row + install line the docs gate demands — then leaves TODOs where
judgment is needed. It refuses to overwrite an existing plugin dir. The remaining items are yours:

1. `<plugin>/.claude-plugin/plugin.json`; add it to `.claude-plugin/marketplace.json` (or run
   `scripts/gen-marketplace.mjs`). *(scaffolded)*
2. Skills under `<plugin>/skills/<name>/SKILL.md`, each in the gate→work→gate shape.
   *(scaffolded as a skeleton — fill in the description: it is the trigger surface.)*
3. If it stamps a project: a planted `AGENTS.md` (+ `CLAUDE.md` pointer) + templates, installed
   via `lib/installer.mjs`.
4. If it has a lifecycle to enforce: define it with `lib/lifecycle.mjs`; ship a Stop hook
   (`<plugin>/scripts/stop.mjs` → `lib/gate-runner.mjs`) + a `gate.sh` shim + `hooks/hooks.json`.
   *(`--with-gate` stamps the trio with a no-op stub gate — wire `resolveRoots`/`check`.)*
5. If it hands off to another plugin: use `lib/handoff.mjs`; define your payload; record evidence in
   tracked state (see [`handoff-protocol.md`](./handoff-protocol.md)).
6. Tests under `test/`; keep `node --test` green (the pre-commit hook enforces it).
