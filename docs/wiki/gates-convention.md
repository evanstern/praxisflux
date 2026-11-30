---
name: gates-convention
description: The cross-cutting pattern that a declared status can never exceed the on-disk artifacts that prove it, enforced by lifecycle declarations plus a Stop hook.
kind: pattern
sources:
  - docs/skill-patterns.md@813b31524ddcd9c8a2a43207f804af9b50f0e80c
  - lib/lifecycle.mjs@0b3238c08375e80dce210ef98d52d76a962d00e7
  - lib/gate-runner.mjs@0f011129e1f44fa7c7a2a43eda2c3d17d2ded148
---

# Gates convention

praxisflux's central integrity rule: **a status can't exceed the artifacts that prove it**. Every
plugin that tracks progress declares an ordered lifecycle and the disk evidence each state
requires; a Stop hook makes the declaration binding by refusing to let the model finish while
any item's status outruns its evidence. The convention is documented in `docs/skill-patterns.md`
(sections 4-5) and implemented by the two chassis modules below.

## How it works

**Lifecycle declarations** (`lib/lifecycle.mjs`). `createLifecycle({ states, artifacts, requires })`
takes an ordered array of status names (index = rank), a map of artifact keys to filenames, and a
map of state to required artifact keys. `computeArtifacts(dir, artifactFiles)` derives presence
booleans from disk with `existsSync`. The returned `check(dir, status, extraRequires)` collapses
all in-force requirements to the earliest state demanding each key, then reports a problem string
for every required artifact missing on disk — e.g. `status=done implies 'built' but required
artifact 'spec' (SPEC.md) is missing on disk`. `extraRequires` lets a caller add dynamically
required artifacts, such as handoff evidence for a delegated build. Vocabulary stays per-plugin
(educate: scaffolded…done; research: branch → analyzed → rendered); only the mechanism is shared.

**Stop-hook enforcement** (`lib/gate-runner.mjs`). A gate is
`{ name, resolveRoots(startDir, ctx) -> string[], check(root, ctx) -> problems[], warn?(root, ctx) -> notices[] }`,
where `ctx` is `{ sessionId, input }` — the invoking session's identity for gates that scope
state to its owner (reorient's run registry); other gates ignore it. The pure core
`evaluate(input, gates)` returns `{ block, message, warnings }`; the harness
`runStopHook({ gates, before? })` reads the Stop-hook JSON from stdin, runs the optional
best-effort `before(input)` upkeep callback, and exits 0 (allow) or 2 (block, problems on
stderr). Key behaviors:

- Honors `stop_hook_active: true` — never blocks a second time, preventing loops.
- The start directory, most specific first: an explicitly-passed `{ cwd }` option, else
  `CLAUDE_PROJECT_DIR`, else the hook input's `cwd`, else `process.cwd()` (spec 062 — an
  explicit argument beats the ambient env var, which still beats the hook's own report of
  where it fired). The only production caller, `runStopHook`, passes no `cwd`, so the real
  Stop-hook path is unchanged. `ctx.sessionId` is the input's `session_id`, else
  `$CLAUDE_CODE_SESSION_ID`, else null.
- **A gate that resolves no roots is a no-op** — the hook never fires outside its own project
  type, so each plugin ships its own hook and gates compose additively across installed plugins.
- A crashing `check` becomes a blocking problem naming the gate and root, and a crashing
  `resolveRoots` blocks the same way (naming the gate and start dir) — never a silent
  zero-root no-op; only `warn` notices are best-effort, surfaced on stderr, and never block
  (used for freshness reminders).

**Directory convention** (uniform across plugins, per `docs/skill-patterns.md` section 5):

- `<plugin>/gates/` — read-only verification logic (the "is this valid?" checkers) and any
  skill-invoked gate CLI. **gates/ never writes to disk.**
- `<plugin>/scripts/` — operational entrypoints only: the Stop-hook shim (`gate.sh`) plus its
  entry (`stop.mjs`), and any state-mutating tracker CLI (educate's `progress.mjs`).

Gate scripts live once in the plugin, referenced as `${CLAUDE_PLUGIN_ROOT}/…` — never copied
into the user's project. The `gate.sh` shims resolve `node` via `command -v` with a
login-shell fallback (Stop hooks run in a minimal non-login shell where nvm/volta/Homebrew
paths may be absent) and exit 0 when node is unavailable — a missing runtime never blocks Stop.

**Judgment steps need evidence plus durable residue, never a bare flag.** Educate's return leg
requires both `handoff.foldedIn` in `progress.json` *and* a `## Post-build` section on disk, so
the most-skipped step can't be rubber-stamped by setting a boolean.

**A ticked checkbox is status too** (`docs/skill-patterns.md` §4, spec 050). spec-bridge derives a
linked card's Done-eligibility from `tasks.md`'s checkboxes, so a *ticked box is a status claim* and
this same rule binds it: a box may not claim a greenness a project gate would deny. The field case
that carded it (2026-08-01, spec 048 phases 1-2): an implementer reported "254 pass, 0 fail" and
ticked its "node --test green" box while four wiki notes were staled and the freshness gate was red;
nothing caught it. The fix is *data, not prose* — a host declares its gates in `.spec-bridge.json`
(`projectGates`: `required` gates green before Done-eligible, `redByConstruction` gates allowed red
mid-PR — the freshness gate between a source edit and its re-pin), and [[spec-bridge-plugin]]'s gate
runs them so a tick cannot stand over a red one. It reuses this convention's fail-closed contract:
a declared command that cannot execute is a blocking problem, never a silent green.

**Where a self-check runs is part of the rule** (`docs/skill-patterns.md` §4, spec 057). A
*code-behavior* assertion gates every commit; a *repo-STATE* assertion — "this repo's own wiki
is fresh", "this repo's own board is honest" — gates the **PR**, never an intermediate action.
The mechanical test: does the outcome depend on uncommitted or in-progress work elsewhere in
the tree (or change with which checkout you run it from)? Then it is repo-state. Mid-PR it is
red by construction for the same reason `redByConstruction` gates are, so a per-commit
placement blocks every commit until the work doctrine sequences last has landed — which trains
`--no-verify` (2026-08-02) and amplifies one red gate into ~50 findings via the project-gate
check above (2026-08-27). praxisflux runs its own at
`node scripts/run-gates.mjs --gates spec-bridge,wiki-freshness --path .` plus CI.

## Connections

- Implemented by [[lifecycle-engine]] (the status-vs-evidence checker) and [[gate-runner]]
  (the Stop-hook harness), both part of the [[chassis]].
- Instantiated in [[research-plugin]], [[educate-plugin]], [[grounding-wiki-plugin]],
  [[codebase-to-course-plugin]], and [[spec-bridge-plugin]] (whose whole premise is this rule
  applied to Spec Kit artifacts), each with its own state vocabulary and gates.
- Two more instances of "artifacts prove status": codebase-to-course's versioned chrome
  (the course gate fails fossilized chrome stamps) and the repo's own release pipeline
  (CI refuses released-surface diffs whose version didn't bump — see [[build-and-release]]).
- Roots resolve via [[project-root]] helpers (`findRootUpwards` / `findRootsDownwards`).
- The wider skill shape (precondition gate → work → output gate) is described in
  [[skill-patterns]]; handoff evidence rules live in [[handoff-protocol]].
- Exercised by the [[test-suite]] (gate tests per plugin plus `evaluate` unit tests).

## Operational notes

- Stop-hook contract: stdin JSON `{ stop_hook_active, session_id, cwd, … }`; exit 0 allows the
  stop, exit 2 blocks with stderr as the message the model sees.
- `CLAUDE_PROJECT_DIR`, when set, overrides the hook input's `cwd` as the search start — but an
  explicitly-passed `{ cwd }` option overrides `CLAUDE_PROJECT_DIR` in turn (see above).
- `readStdin` resolves to an empty string on a TTY, so a hook entry is safe to run by hand.
- Warnings never block: blocking problems win, otherwise warnings print to stderr and the hook
  still exits 0.
