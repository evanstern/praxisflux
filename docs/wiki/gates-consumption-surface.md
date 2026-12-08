---
name: gates-consumption-surface
description: How consumer repos run praxisflux gates, split from [[build-and-release]] — the @praxisflux/gates npm package from build-npm.mjs, the composite action (action.yml) running it at a pinned release via npx, and scripts/run-gates.mjs: exit codes (0 pass, 1 fail, 2 usage), scope full|pr, report mode, stale-notes/failed outputs. Load when changing build-npm.mjs, action.yml, run-gates.mjs, or docs/consuming-gates.md, or debugging a consumer's gate run.
kind: component
sources:
  - scripts/build-npm.mjs@11932fdebc65eef5e857c8cbd39e155bccaabed7
  - scripts/run-gates.mjs@b8895cd9f27b84113e5e0a1bf0b5a3a85c034fa7
  - action.yml@9da735e3e41453646d9f7ca9a91f792972de4bb7
  - docs/consuming-gates.md@71403a701e99293a82d2a869ab03dc4ddf806e3b
---

# Gates consumption surface

The consumption half of [[build-and-release]]: how repos that don't carry praxisflux run its
gates. One runner (`scripts/run-gates.mjs`) is shipped two ways — as the bin of the
`@praxisflux/gates` npm package and behind the repo's composite GitHub Action — and the
consumer-facing contract is documented in `docs/consuming-gates.md`. That doc opens with
the enforcement split the suite delivers: installed Stop hooks are advisory/opt-in by
design (never blocking over a missing runtime), while this CI surface at a pinned release
is the authoritative enforcement point — gates make dishonest status expensive locally and
impossible in CI.

## npm package staging

`scripts/build-npm.mjs` (run as `node scripts/build-npm.mjs [--out <dir>]`, default
`dist/npm/`) carves the gate surface into an installable npm package (`PACKAGE_NAME`,
`@praxisflux/gates`): the same `scripts/run-gates.mjs` the action uses, root `lib/`, each
gate plugin's `gates/` dir with a real copy of `lib/` copied in beside it (npm cannot pack
symlinks — the build fails on any symlink in the output; it copies `lib/` directly from
repo-root, independent of each plugin's own vendored copy), and the course gate's
`validate.mjs` reference. `package.json` is generated from `marketplace.json`, so the npm
version is lockstep by construction; `docs/consuming-gates.md` ships as the README, root
`LICENSE` (MIT) rides along, and the bin `praxisflux-gates` points at the runner.
`test/build-npm.test.mjs` packs the tree and drives the bin through a `node_modules/.bin`
symlink, asserting the contract exit codes.

## The composite action

`action.yml` + `scripts/run-gates.mjs` + `@praxisflux/gates` make the repo double as a
composite GitHub Action: consumer repos run the gates at a pinned release tag with
`uses: evanstern/praxisflux@v<version>` and a validated `gates:` input (`spec-bridge`,
`wiki-freshness`, `course`; unknown names fail loudly). The action's internals run
`npx --yes @praxisflux/gates@<pin>` — the npm package staged by `build-npm.mjs`, its pin
stamped in lockstep by `sync-version.mjs` and guaranteed live before the tag exists by the
release ordering in [[release-pipeline]] (the TASK-17 migration; the run-from-checkout era
ended with it). Non-GitHub CI and local one-offs call `npx @praxisflux/gates` directly.
Either way `run-gates.mjs` maps gate names onto the existing gate functions against the
consumer workspace. Exit codes are the contract (0 pass · 1 gate failure — a gate that
crashes while running counts as failed · 2 usage error); `wiki-freshness` detects a shallow
clone and names the `fetch-depth: 0` fix — but only while the corpus still has legacy
(`verified_against`) pins (`corpusHasLegacyPins`); a fully blob-pinned corpus needs no
history and the check is skipped.

## Scope, mode, and CI outputs

Since 1.1.0 (spec 075, decision D29) the runner takes `--scope full|pr`, `--mode
enforce|report`, `--base <ref>`, and `--fanout-max <int>`; action.yml exposes them as the
`scope`, `mode`, `base`, and `fanout-max` inputs (defaults `full`, `enforce`, empty, `2`).
`validateOptions` rejects bad values as usage errors (exit 2). Only `wiki-freshness` reads
scope/base/fanoutMax: under `scope: pr` it fails only drift from the PR's own commits,
downgrades drift inherited from base to a warning, and fails closed when the base does not
resolve (empty `base` resolves `origin/$GITHUB_BASE_REF`, else `origin/main`; semantics in
[[grounding-wiki-plugin]]). `--mode report` prints the same lines and always exits 0.
`writeCiFiles` appends a markdown summary to `GITHUB_STEP_SUMMARY` and writes the
`stale-notes` / `failed` outputs to `GITHUB_OUTPUT` when those env vars are set; `failed`
is true whenever any gate had problems, in either mode. `docs/consuming-gates.md` documents
the parallel-lanes pattern: `scope: pr` on PRs plus a report-mode backstop on `main`.

## Connections

- Split summary-style from [[build-and-release]], which owns the packaging, catalog,
  version-lockstep, and docs-sync tooling; `sync-version.mjs` (described there) is what
  stamps this action's npx pin.
- The publish-before-tag ordering that makes the pinned `npx` call race-free is
  [[release-pipeline]]'s invariant.
- The gates the runner exposes are the [[gates-convention]] in consumer repos:
  `spec-bridge`, `wiki-freshness` (see [[grounding-wiki-plugin]]), and `course`. The
  `spec-bridge` gate honors the checked repo's own `.spec-bridge.json` — `strictDone` and
  the opt-in phase-level `statusVocabulary` ([[spec-bridge-plugin]]) — so consumer boards
  are judged at the granularity they opted into.
- Guarded by the [[test-suite]]: `test/build-npm.test.mjs` (packed-tarball bin contract) and
  `test/run-gates.test.mjs` (gate registry ↔ action.yml agreement, shallow-clone failure,
  symlinked-checkout invocation, crash-during-run exit code, option validation, report
  mode, CI files).

## Operational notes

- `run-gates.mjs`'s run-as-CLI entry uses `runAsCli` from `lib/cli.mjs`, which realpaths
  both `import.meta.url` and `process.argv[1]` before comparing — Node resolves the former
  through symlinks but leaves the latter as typed, so the naive equality check made any
  invocation through a symlinked checkout path silently run zero of the CLI body (a green
  exit having checked nothing). `test/run-gates.test.mjs` regression-covers the symlinked
  invocation.
- An empty or unknown `--gates` list is a usage error (exit 2), never a silent skip —
  `validateGateNames` throws these. With `validateOptions`' bad scope/mode/fanout-max, they
  are the ONLY exit-2 paths (report mode still exits 2 on them).
- An exception thrown WHILE a gate runs is that gate's failure (exit 1), never usage:
  `runGates` converts the throw into a problem naming the gate and the error. The CLI's
  usage try/catch wraps validation only — gate execution sits outside it, so a crashing
  gate can't masquerade as exit 2 (it once did: execution ran inside the usage catch, and
  a broken-symlink wiki note walked a real CI consumer into "usage error: ENOENT").
