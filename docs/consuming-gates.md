# Consuming praxisflux gates from another repo

praxisflux's gates — "status can't exceed proven artifacts" — are enforceable in repos that don't
carry praxisflux itself. There are two enforcement points, deliberately split the same way praxisflux
splits them for its own development:

- **Locally / interactively**: the installed plugins' Stop hooks run the gates as you work.
  These float with plugin updates and are **advisory and opt-in by design** — they exist
  only where a plugin is installed, and they never block over a missing runtime (a `gate.sh`
  that can't find `node` notices once on stderr, then no-ops).
- **In CI**: the composite GitHub Action runs the same gates at a **pinned release**. CI is
  **authoritative**. Pin drift between local and CI is fine by design.

The tenet this split delivers: **gates make dishonest status expensive locally and
impossible in CI.** Local hooks raise the cost of overstating what's proven while you work;
the CI surface below is where an overstated status actually cannot land.

## The action

```yaml
jobs:
  gates:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0        # wiki-freshness resolves pins through git history
      - uses: evanstern/praxisflux@v0.5.0
        with:
          gates: spec-bridge, wiki-freshness
```

The action runs the gates via `npx @praxisflux/gates@<version>` — the npm package carved from
the same tree, pinned in lockstep with the tag you chose, and guaranteed live before the tag
exists (release order: npm publish, then tag). No install step, no dependencies (the gates
are zero-dependency Node, and every runner ships node + npm). Upgrade by bumping the tag;
Dependabot's `github-actions` ecosystem automates that.

### Inputs

| input        | default       | meaning |
|--------------|---------------|---------|
| `gates`      | *(required)*  | Comma-separated: `spec-bridge`, `wiki-freshness`, `course`. An unknown name fails the build — gates never skip silently. |
| `path`       | `.`           | Repository root to check, relative to the workspace. |
| `wiki-dir`   | `docs/wiki`   | Grounded-corpus directory for `wiki-freshness`. |
| `course-dir` | `docs/course` | Built course directory for the `course` gate. |
| `scope`      | `full`        | `wiki-freshness` scope: `full` or `pr` (see below). |
| `mode`       | `enforce`     | `enforce` fails the step when any gate fails. `report` prints the same lines, writes the outputs, and always passes. Applies to every gate. |
| `base`       | `""`          | Base ref for `scope: pr`. Empty resolves `origin/$GITHUB_BASE_REF`, else `origin/main`. |
| `fanout-max` | `2`           | `wiki-freshness` warns when one source path is listed in more notes than this. |

### Outputs

| output        | meaning |
|---------------|---------|
| `stale-notes` | Comma-separated stale `wiki-freshness` note paths, failed or downgraded. Empty when none. |
| `failed`      | `true` when any gate had problems, in either mode; else `false`. |

The runner also appends a markdown summary of every gate's problems and warnings to the job's
step summary.

### The gates

- **`spec-bridge`** — every Backlog task linked to a Spec Kit spec dir carries a status its
  spec artifacts prove (needs a `backlog/` dir; passes trivially with zero linked tasks).
  The gate honors the checked repo's own `.spec-bridge.json`: `strictDone` (analyze-gated
  Done) and `statusVocabulary` (opt-in phase-level status names, enforced at that finer
  granularity). The contract for both lives in `spec-bridge/README.md`.
- **`wiki-freshness`** — every `docs/wiki` note is fresh against its pin. A blob-pinned note
  (`path@<sha>` in `sources:`, no `verified_against:`) checks content only and passes in a
  shallow clone. `fetch-depth: 0` is needed only while any note still carries a legacy
  `verified_against:` commit pin — a shallow clone fails those with exactly that fix; once
  the corpus is fully migrated (`grounding-wiki/scripts/migrate-pins.mjs --check` exits 0),
  drop `fetch-depth: 0`.
  Under `scope: pr`, a stale note fails only when this PR's own commits drifted its sources
  (inside the window). Drift inherited from base (outside) is a notice, not a failure. When the
  base ref does not resolve, `scope: pr` fails closed: every stale note fails. Non-stale
  failures (unknown pin, missing source) fail under both scopes. The gate also warns when one
  source path is listed in more than `fanout-max` notes. A note with `fanout_exempt: <reason>`
  in its frontmatter is not counted. The fan-out warning never fails the gate.

### Parallel lanes (decision D29 pattern)

With several PRs open at once, each merge would otherwise turn every sibling PR red. Gate PRs on
their own drift only, and catch inherited drift on `main` with a report-mode backstop:

```yaml
on:
  pull_request:
  push:
    branches: [main]
jobs:
  pr-gates:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - uses: evanstern/praxisflux@v1.1.0
        with:
          gates: spec-bridge, wiki-freshness
          scope: pr
  main-backstop:
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - id: gates
        uses: evanstern/praxisflux@v1.1.0
        with:
          gates: wiki-freshness
          mode: report
      - if: steps.gates.outputs.stale-notes != ''
        env:
          STALE: ${{ steps.gates.outputs.stale-notes }}
        run: echo "stale on main: $STALE"  # upsert a re-ground tracker card here
```
- **`course`** — a built codebase-to-course course passes its output gate (self-contained,
  quizzes/translations per module, current chrome stamp).

## The npm package

The same surface ships on npm as **`@praxisflux/gates`** (published with provenance by the
release pipeline, version lockstep with the marketplace release), so non-GitHub CI and
one-off local runs need no praxisflux checkout:

```sh
npx @praxisflux/gates --gates spec-bridge,wiki-freshness --path /path/to/repo
```

The package's bin (`praxisflux-gates`) is `scripts/run-gates.mjs` itself, carved out by
`scripts/build-npm.mjs` with the chassis and gate modules alongside — same flags, same exit
codes, same failure lines.

## The contract

Gate names, inputs, and exit codes (0 all pass · 1 any gate failed — a gate that crashes
while running counts as failed · 2 usage error) are
praxisflux's versioned consumer interface, released and semver-bumped like everything else
(`docs/releasing.md`); each failure line names its fix. You can also invoke the runner
directly from any praxisflux checkout:

```sh
node scripts/run-gates.mjs --gates spec-bridge,wiki-freshness --path /path/to/repo
```
