---
name: educate-plugin
description: Socratic learning-project plugin — plants a project AGENTS.md (with a CLAUDE.md pointer), orchestrates the lesson lifecycle, hands SPECs to build, and gates "done" on artifacts via a Stop hook.
kind: component
sources:
  - educate/.claude-plugin/plugin.json@c7625900a5c6a059c7ef946b8ac1540fa0e222a2
  - educate/skills/start/SKILL.md@bf1bd56d768e0dc2384d2790d2071a1bc674fac5
  - educate/skills/lesson/SKILL.md@4288c0c92250a65b8ce962f60cc9e3537bc5cde6
  - educate/gates/dod.mjs@93d2523443d6b20cecd09712596128f3c2792922
  - educate/gates/wiki.mjs@0803459b3ab6c7a5b5af43107aaae5553ab7ea28
  - educate/hooks/hooks.json@f7839da53b2aa9382ffbb02790e23efc7fde55ad
  - educate/scripts/gate.sh@a87f16ca937104046acd1d844dc34ab0c6b9ea6b
  - educate/scripts/progress.mjs@92ec4f44c656ee572a5e49531945e66904817135
  - educate/scripts/stop.mjs@5824e149c281307b067db8e6c594ce6cfbbd9361
  - educate/scripts/wiki.mjs@449d53484157297e327c1bd77a0c032e76fa13af
  - educate/templates/AGENTS.md@eb2f7b7de67ae322cdf7c69d9222ae2d3b36a569
  - educate/templates/progress.schema.json@da965801b112f65982e92a06fadb3d846f0f1b57
---

# educate plugin

The `educate` plugin (lockstep with the marketplace version) turns a folder into a Socratic learning project: it teaches
lessons, authors build SPECs for the `build` plugin, and refuses to mark a lesson `done`
until auditable artifacts — notes, decks, guides — exist on disk, so learning produces
durable, verifiable work product rather than ephemeral chat.

## How it works

**Favored-home placement.** Lessons live at `topics/<topic-slug>/<NNN>-<lesson-slug>/`,
numbered from 101; the `topics/` directory is the project marker (root resolution in
`educate/scripts/progress.mjs` and `educate/scripts/wiki.mjs` tries `--root`, then
`$EDUCATE_PROJECT_ROOT`, then `findRootUpwards(cwd, hasChild("topics"))`). The
`educate:start` skill is the installer: it plants `templates/AGENTS.md` as the project's
always-on layer, plus a thin `CLAUDE.md` pointer (`@AGENTS.md`) so Claude Code loads the
same bytes (plugins have no always-on slot), by **rendering, never raw-copying** —
`{{PROJECT_NAME}}` and `{{EDUCATE_PLUGIN_ROOT}}` are substituted at plant time (the
`lib/template.mjs` `render()` contract), so the planted gate/wiki commands are runnable as
written in a user-project shell where `$CLAUDE_PLUGIN_ROOT` is undefined; the commands also
omit `--root`, relying on the scripts' walk-up root resolution from inside the project. It
then copies `templates/.template/` to `topics/.template/` and plants
`templates/progress.schema.json` as `topics/progress.schema.json`. Re-running it migrates
legacy `_template/` / `_progress.schema.json` names and refreshes boilerplate — diffing the
planted `AGENTS.md` against the *rendered* template so placeholder substitutions never read
as user edits (a legacy project with only `CLAUDE.md` gets the same diff-and-consent move
offered, writing the result to `AGENTS.md` plus the pointer) — never touching real lessons.

**Lifecycle and DoD gate.** `educate/gates/dod.mjs` defines `STATES` —
`planned, scaffolded, taught, spec'd, built, decked, done` — and `ARTIFACT_FILES` mapping
progress keys to filenames (`checklist.md`, `raw-notes.md`, `deck.html`, `guide.md`; handoff
payloads are deliberately absent — they are transient `.handoff/` messages, never lesson
artifacts, so nothing is derived from loose `HANDOFF.md`-style files). `lifecycleFor(progress)` builds a
lifecycle via `createLifecycle` from `lib/lifecycle.mjs`: `done` always requires `checklist`
+ `rawNotes`; when `decksRequired` reads `definitionOfDone.decksStandardForEveryLesson` as
set — array-or-flag tolerant like `isDelegated`, so an empty array does NOT require decks —
`decked` and `done` also require `deck` + `guide`. `topicDoDProblems` additionally verifies any `deck.html` on
disk with `checkHtml` from `lib/selfcontained.mjs` (no Google-Fonts exception) and checks
cursor integrity. Gates never write; the mutating tracker is `scripts/progress.mjs`, whose
`--sync` derives each lesson's `artifacts` map from disk and `--check` exits non-zero on
problems.

**Progress as tracked state.** `topics/<topic>/progress.json` (schema
`templates/progress.schema.json`) is the source of truth: lifecycle, per-lesson `artifacts`
map, a `cursor` (`current`/`currentStatus`/`nextAction`) for resuming, and judgment fields.

**Teach→build seam.** For delegated-build topics the lesson skill writes the SPEC as a
handoff request (`.handoff/<id>.md`, `kind: request`, `from: educate`, `to: build`); payloads
are transient, evidence lives in `progress.json` (`handoff.specd/returned/foldedIn`).
**educate owns every `progress.json` write on the seam** (TASK-63): build returns only the
`.handoff/` response, and the lesson skill's return leg — on finding the pending response —
records `handoff.returned=true` + status `built` before folding findings in.
`dod.mjs` blocks status ≥ `built` without `handoff.returned`, and blocks `done` unless
`foldedIn` is true *and* `hasReturnLegResidue` finds a `Post-build` (or `Return leg` /
`Build findings`) heading in `guide.md` or `raw-notes.md` — the return leg can't be skipped.

**Wiki roll-up.** `gates/wiki.mjs` derives navigation indexes over the isolated research
vaults (`.research-vault` sentinel) a topic accumulates: `renderTopicWiki` →
`topics/<topic>/WIKI.md` (one row per vault, linking its `Home.md`) and `renderProjectWiki` →
`topics/WIKI.md`. `scripts/wiki.mjs` owns the writes (`--sync`/`--check`); its single-topic
`--check` carries the same vault-count guard as `syncTopicWiki`'s `skipped`, so a vault-less
topic gets a distinct "no research vaults" verdict at exit 0 rather than an unconvergeable
"stale (run --sync)" (`--all` pre-filters to vaulted topics), and
`progress.mjs --sync` regenerates both as part of the lesson ritual; the indexes use plain
relative Markdown links, never wikilinks, so corpora stay isolated.

**Hook.** `hooks/hooks.json` registers a `Stop` hook running `scripts/gate.sh`, a shim that
execs `scripts/stop.mjs`; that entry uses `runStopHook` from `lib/gate-runner.mjs` with one
gate — `check` = DoD problems (blocking), `warn` = `wikiStalenessWarnings` (advisory only).
Because Stop hooks run in a minimal non-login shell, the shim resolves `node` via
`command -v` with a login-shell fallback (`$SHELL -lc`); when node is genuinely
unavailable it emits a one-time stderr notice (deduped by a suite-wide sentinel file
under `TMPDIR`) and still exits 0 — advisory by design, the gate never blocks Stop over
a missing runtime.

## Connections

- The build leg rides [[handoff-protocol]] to and from [[build-plugin]]; educate folds the
  findings back and keeps the evidence.
- The DoD gate composes [[lifecycle-engine]] and [[selfcontained-verifier]] and runs through
  [[gate-runner]], following [[gates-convention]] (gates read, scripts write).
- Root resolution and vault discovery use [[project-root]]; wiki parsing uses
  [[markdown-module]] and dates from [[chassis-utilities]] — all part of the [[chassis]].
- `educate:start` is the archetype for [[installer]]; optional grounding hands off to
  [[research-plugin]]; decks borrow from [[toolkit]]; skills follow [[skill-patterns]].

## Operational notes

- `EDUCATE_PROJECT_ROOT` overrides root discovery; `--root` beats both. Exit codes: 0 clean,
  1 problems/staleness, 2 usage; `--gate` mode exits 0 silently outside an educate project.
- The Stop hook blocks on DoD failures but only warns on stale `WIKI.md`; wiki `--sync` over
  a pre-index project is the migration path (derives from `Home.md` trunks already on disk).
- The run-as-CLI entries of `progress.mjs` and `wiki.mjs` use `runAsCli` from `lib/cli.mjs`
  (realpaths both sides of the comparison), so invoking them through a symlinked path runs
  the CLI instead of silently doing nothing.
