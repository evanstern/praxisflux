---
name: test-suite-catalog
description: Per-file coverage catalog of the node --test suite, repo-tooling half — what each chassis, packaging, scaffolding, docs-drift, install-path, and CI-runner test file pins down, one bullet per file. Plugin-gate and cross-plugin-seam suites are cataloged in test-suite-catalog-plugins.
kind: pattern
sources:
  - test/build.test.mjs@198dd4cfd6387a14b73f80e7cbe21d79814b5c9a
  - test/build-npm.test.mjs@d66553f0777af4a75bd2dbee731ac05eab4dcedb
  - test/chassis.test.mjs@ac8c84d51a45092944c594967f81d4f7f533da81
  - test/design-tokens.test.mjs@15d95b7b759cdb4735a1bf81dae81acf4cf416ab
  - test/check-docs.test.mjs@fcd9e2734dcdc3f3df44a8e0600a8c879badbdf1
  - test/gate-shim.test.mjs@94208086b0259173f5376d6589da130a39434838
  - test/gen-marketplace.test.mjs@933148b7299b7b68bf87bf8d19a79a61baac9f34
  - test/html-base.test.mjs@787d3f7de9b13e8992f4be3483315ca9adefb295
  - test/install-path.test.mjs@6390fe4a937a0f1bd757874a66b2f78c6ab17cb7
  - test/new-plugin.test.mjs@575bd97529dd15a3bc140ff80570800c61399007
  - test/run-gates.test.mjs@a9d7b8d30e3809a8185b8ec1dcccefd033d48d5f
  - test/structured-offload.test.mjs@e3627d73a258c2e7b05c725a235b0368228d4477
  - test/sync-lib.test.mjs@c097cdb1f644f8140975b61b3f4feaa470360e98
  - test/sync-shared.test.mjs@361865f92e9b00f8ee02cb313867e7bdb61a8a00
  - test/sync-version.test.mjs@ea6883d6b3c6a04fbcbac0d92657eda9270e8236
  - test/triage-offload.test.mjs@716a6f2e2777d9115865461e58f602e548879c4c
  - test/version-bump.test.mjs@00ded355de0539d5044b5f6bdae576118755755c
size_budget_exempt: dense one-bullet-per-file catalog, nothing splittable without losing per-file granularity — over cap and growing — 8134/8000 at TASK-0149
---

# Test suite — per-file coverage catalog (chassis, tooling & release)

The per-file map of the [[test-suite]] (conventions, hook and CI enforcement live there),
split summary-style across two notes. This half: the repo's own machinery — the shared
chassis, packaging and release tooling, docs drift, scaffolding, the CI gate runner, and
the marketplace install path. The plugin-gate and cross-plugin-seam suites are cataloged
in [[test-suite-catalog-plugins]].

One bullet per `test/*.test.mjs` file:

- `test/build.test.mjs` — `scripts/build.mjs` packaging (`buildPlugins`): full builds wipe
  `dist/` and plainly copy each plugin's already-real vendored `lib/`; `--plugin` cleans
  only its target (siblings and `dist/npm` survive, stale target files don't); unknown
  plugins throw before cleaning; a bare `--plugin` exits 2 with usage, never a TypeError.
- `test/build-npm.test.mjs` — `scripts/build-npm.mjs` (the `@praxisflux/gates` carve): the
  staging tree is symlink-free, lockstep-versioned, and carries the contract files;
  `stampNpxPin` rewrites only the named package's pins, and action.yml's npx pin matches
  the marketplace version; the integration proof packs the tree, lays the tarball out as
  npm install would, and drives the bin through a `node_modules/.bin` symlink — usage exit
  2, a passing gate exit 0, a failing gate exit 1 with the fix named.
- `test/chassis.test.mjs` — smoke tests for `lib/`: project-root finders, markdown
  frontmatter/wikilinks, dates, templates, `checkHtml`/`externalLoads`, `createLifecycle`,
  installer helpers, and gate-runner `evaluate` (incl. crashing `resolveRoots`/`check`).
- `test/check-docs.test.mjs` — the docs-sync structural gate: fixtures for each omission
  (missing plugin row / install line / chassis module / releasing link), the plugin census
  ("<N> plugins" count claims vs `marketplace.json`, in words and digits; ghost rows and
  install lines for unregistered names), "the praxisflux repo itself is in sync", and
  stop-docs' `underRepo` root match (symlinked launch fires; siblings never match).
- `test/gate-shim.test.mjs` — every shipped Stop-hook shim's node-missing path
  (catalog-derived): with no resolvable node, `gate.sh` still exits 0 but emits its
  one-time stderr notice; the `TMPDIR` sentinel keeps later runs — and other shims — silent.
- `test/design-tokens.test.mjs` — the `praxisflux:tokens` region of `lib/html/base.html`: text
  pairs ≥4.5:1 and series colours ≥3:1 in both modes, duplicated theme blocks agree, no URL.
- `test/gen-marketplace.test.mjs` — the generative catalog: an unregistered plugin dir gets
  a marketplace entry, hand-set category/tags survive, regeneration is idempotent, and the
  repo's own catalog is never stale.
- `test/html-base.test.mjs` — `lib/html/base.html` + the deck template pass the
  self-contained verifier with zero warnings.
- `test/install-path.test.mjs` — the marketplace install path end to end, two shapes: (1)
  the Claude Code cache install — for every plugin shipping `hooks/hooks.json`
  (catalog-derived), copy the plugin (no symlink survives — a no-op now that `lib/` is
  already real), then spawn the exact Stop command from hooks.json with fake hook JSON on
  stdin — exit 0 clean, exit 2 with the gate's message on a violating fixture, exit 0 under
  `stop_hook_active` and from a spaced install path; (2) `simulateFlattenedArchive()`
  (TASK-0147) reproduces the Claude desktop app's symlink-unaware sync (every symlink
  written as plain text) — for all ten plugins, `lib/` survives as a real directory and
  every `.mjs` module's imports resolve (no `ERR_MODULE_NOT_FOUND`), and hook-shipping
  plugins' Stop hooks run clean from that tree. Runs hooks as Claude Code spawns them, not
  in-process; own CI job.
  Plus educate's plant simulation: the rendered `templates/AGENTS.md` leaves no
  `{{…}}`/`${CLAUDE_PLUGIN_ROOT}` behind, and every planted command runs as written from a
  user project with `CLAUDE_PLUGIN_ROOT` scrubbed from the environment.
- `test/new-plugin.test.mjs` — `scripts/new-plugin.mjs` scaffolding: the stamped plugin
  passes `checkDocs` unmodified (README row + install line inserted, "<N> plugins" count
  claims rewritten in words and digits) and `genMarketplace` regenerates as a no-op;
  the plugin version rides the marketplace's (sync-version lockstep), SKILL.md carries
  the frontmatter the bump gate keys on plus the gate→work→gate sections, and a vendored
  real copy of repo-root `lib/` is committed (not a symlink); rerunning fails safely
  instead of clobbering, `--with-gate` stamps the Stop-hook trio as a safe no-op (quoted
  `${CLAUDE_PLUGIN_ROOT}` expansion, executable `gate.sh`, dependency-free stub gate
  resolving no roots), and non-kebab-case names are rejected before touching disk.
- `test/run-gates.test.mjs` — `scripts/run-gates.mjs` (the CI consumption surface behind
  action.yml): unknown or empty gate lists are usage errors (exit 2), never silent skips;
  `ci.yml` still runs the repo's own spec-bridge + wiki-freshness self-checks (spec 057:
  repo-state, so not a `node --test` assertion); failures name the fix (course's missing
  index.html, shallow clone → `fetch-depth: 0`) — the shallow-clone catch now applies only
  with a legacy-pinned corpus (spec 076 R2); an all-blob-pinned one is unaffected, proven
  both ways; an exception thrown while a gate runs exits 1, never 2; the
  `GATES` registry and action.yml's gate list are drift-checked against each other; the
  realpathed run-as-CLI guard fires through a symlinked checkout; bad
  `--scope`/`--mode`/`--fanout-max` exit 2; `--scope pr` reaches wiki-freshness; report mode
  exits 0 with `failed=true`; `writeCiFiles` writes only when the env names its files.
- `test/structured-offload.test.mjs` — `lib/structured-offload.mjs` (spec 063) against
  `node:http` stubs, no live model: a valid response validates for both `api` values, and
  the request body carries the schema structurally (Ollama `format`, OpenAI-compatible
  `response_format.json_schema.schema`); prose/invalid JSON, a wrong enum value, and a
  missing required property all fall back with the matching `reason`; a sleeping server
  falls back to `timeout`, a closed port to `refused`, and no/malformed config to
  `unconfigured`; residue is recorded to `residuePath` on both success and fallback;
  `validateSchema` is also exercised directly.
- `test/triage-offload.test.mjs` — `grounding-wiki/scripts/triage-offload.mjs` (spec 065),
  the wiki-update REVIEW-pile offload consumer, against `structured-offload`'s stub-server
  conventions: a valid `computed-re-pin` whose `deciding_path` is in the diff's file list is
  honored; an out-of-list `deciding_path`, a prose response, and a wrong enum value all fall
  back per note; no config routes every REVIEW note to fallback, byte-identical to today's
  in-session triage; a fresh corpus routes nothing; the script never writes.
- `test/sync-lib.test.mjs` — `scripts/sync-lib.mjs`: the repo's own ten plugin `lib/`
  copies are in sync (`driftReport` empty); a fixture with a tampered or missing file is
  caught, and `syncLib` fixes it.
- `test/sync-shared.test.mjs` — stamped visual-contract regions in consumers match their
  canonical sources (`driftReport` empty); `stampRegion` replaces only marked bodies.
- `test/sync-version.test.mjs` — argv guard: refusals exit 2 + usage, version
  files byte-identical (fixture copy); valid stamp, downgrade, `--check` covered; planted stamps.
- `test/version-bump.test.mjs` — the release bump gate (`check-version-bump.mjs`): pure
  `evaluate()` scenarios (exempt/surface/tag-reuse/skill-version cases, incl. a non-semver
  base skill version failing loudly instead of skipping the increase check) plus an
  end-to-end run of the git wrapper over a throwaway git repo.

## Connections

- Parent note: [[test-suite]] — conventions, pre-commit/pre-push hooks, and the CI layer.
- Sibling half: [[test-suite-catalog-plugins]] — the plugin-gate and cross-plugin-seam files.
- `sync-shared.test.mjs` imports `driftReport` from the [[build-and-release]] tooling, so
  hand-edited region drift fails the same suite the pre-commit hook runs.
- `build-npm.test.mjs` and `run-gates.test.mjs` pin the [[gates-consumption-surface]] — the
  npm package and composite action consumers run.
