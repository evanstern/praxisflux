---
name: pdlc-plugin
description: The pdlc plugin — suite-level installer plus the lifecycle's orchestrator; bootstrap plants the always-on PDLC grounding as a version-stamped AGENTS.md block, CLAUDE.md pointer (scripts/plant.mjs, whose --check exits 1 with a remedy line and is what a bump forces a re-plant against), stamps the .pdlc sentinel, gitignores .handoff/ (tracked, or local-only), opts into the peers (Backlog.md 2.0.5+ with consent-gated migration, Spec Kit, Jira) and two hooks.
kind: component
sources:
  - pdlc/.claude-plugin/plugin.json@38636de7c3613be945b6cc8031045afebf83f8b8
  - pdlc/README.md@24207a4c832710220b2fde7163431e60cc923763
  - pdlc/skills/bootstrap/SKILL.md@510282ce774cda0381bfbb683e6b35cab7803136
  - pdlc/skills/design-rounds/SKILL.md@406b5f179f289b822e821f1d05468f09cfc22bb7
  - pdlc/skills/pr-review-sweep/SKILL.md@e08f66e3637e991dc5cc2748e973268397a67540
  - pdlc/scripts/plant.mjs@4944755fe9e7a74d56708e0ee638ce2362868190
  - pdlc/scripts/tiers.mjs@2fc36684d61f762f94495f0e816339006894bb69
  - pdlc/scripts/backlog-floor.mjs@1ce4d2f5160e617b136a5d5560d6f797d2368b74
  - pdlc/scripts/pdlc.mjs@61304cb3783513e7c38cbd25ad260bb9990987e2
  - pdlc/templates/AGENTS.md@5791968c39140a1533fb502f3b37122814ab2c11
  - pdlc/templates/model-tiers.json@91a10f95852df97840edc593fb354a9e1286d16c
  - pdlc/hooks/read-size-gate.mjs@83cb5fa6a14ae4103bd8d47805aab38109cc849c
  - pdlc/hooks/README-read-size-gate.md@1a1f0f6b9190f83721f5dbca58b5518b72cb3119
size_budget_exempt: over cap and growing — 8047/8000 at TASK-0138; splitting is separable
---

# pdlc plugin

The `pdlc` plugin (lockstep with the marketplace version) is the **suite-level installer plus
the lifecycle's own orchestrator**: `pdlc:bootstrap` stamps a folder (new or existing) as a
**praxis-development-lifecycle project** whose always-on context knows the whole loop — the
suite-wide application of the [[skill-patterns]] rule "plant a project AGENTS.md, with a
CLAUDE.md pointer" (a plugin has no always-on slot). Four further skills run the lifecycle
it installs.

## The sibling skills — covered in their own notes

Four seams, four notes, each carrying its own skill's pins: `design-rounds` owns the seam
**before** the spec, where sweep's ordering cannot start — work whose deliverable is
unknowable until an operator picks among options ([[pdlc-design-rounds]]); `sweep`
orchestrates a set of board tasks into merged PRs, parallel lanes and serial merges
([[pdlc-sweep]]); `refactor-triage` closes the seam **after** the merge, evaluating merged
work for debt and intent drift and carding accepted findings back
([[pdlc-refactor-triage]]); `pr-review-sweep` works the feedback on a pull request — triage
each review comment, card the fixes and deferrals, sweep the fixes under the host's standing
orders, reply on the threads ([[pdlc-pr-review-sweep]]).

## The planted grounding is a marked block, not a file

Everything planted rides between `<!-- pdlc:grounding BEGIN/END -->` markers rendered from
`pdlc/templates/AGENTS.md` into the host's `AGENTS.md` — composing with an existing one,
refreshed wholesale, drift never overwritten without `--force`; `CLAUDE.md` is a thin
`@AGENTS.md` pointer so Claude Code loads the same bytes (a legacy CLAUDE.md-resident block is
replaced by a new render in AGENTS.md, only under `--force`; text added inside any block is
deleted by a forced plant, and `--diff` shows it first). Peer conventions ride nested `pdlc:peer:*`
sub-blocks, stripped unless opted in. [[pdlc-grounding-block]] owns both that mechanism in
full and what the block *says* (the 101 principles and per-peer mappings, corpus-loading and
Gates rules, `## Model tiers` and its `Dispatch:` record marker).

One property belongs here, because `plant.mjs` is where it bites: the BEGIN marker **stamps
the planting version**, so a marketplace bump drifts every planted block by construction and
forces the re-plant into the same PR ([[release-pipeline]]).

Since bootstrap 0.15.0 (spec 076) an **update** run adds a precondition check ahead of the
plant: when `<root>/docs/wiki/INDEX.md` exists, it runs
`grounding-wiki/scripts/migrate-pins.mjs --check <root> docs/wiki` and reports the result —
exit 0 means the corpus is already on blob pins, exit 1 names the legacy-note count, and
the skill tells the operator to migrate (`/grounding-wiki:wiki-update` or the script
directly) before the repo's next squash merge.

Since 1.3.0 (spec 077, bootstrap 0.16.0) the bootstrap skill treats the top-level `advisor`
key of `.claude/model-tiers.json` as **opt-in, never planted by default and never a tier**;
`scripts/tiers.mjs` validates it (`ADVISOR_CHECKPOINTS`, `hostAdvisorModel`, `advisorReport`)
and warns, exit code unchanged, when no host `advisorModel` is found.

Bootstrap 0.17.0 (1.4.0, TASK-0152) wired the `backlog` MCP server at Claude Code local
scope. **1.5.0 (TASK-0155, bootstrap 0.18.0) replaced that step**, since Backlog.md 2.x has no
MCP server. Bootstrap now offers, and only on the operator's yes runs,
`claude mcp remove backlog -s local`, for an entry that is local-scope with command `backlog`
and args `mcp start`, before and independent of the migration question. Every other scope is left alone, and a missing `claude` CLI is reported.

## Deterministic core: scripts/plant.mjs

A dual-use module (library + CLI, [[chassis-utilities]]' `runAsCli`) on the [[installer]]
chassis and `template.mjs`:

```
node ${CLAUDE_PLUGIN_ROOT}/scripts/plant.mjs --root <dir> [--name <n>] [--peer <p>]…
       [--hook root-guard] [--local-only] [--check] [--diff] [--force]
```

renders the expected block and lands it in `AGENTS.md`, reported as `agentsMd`
(`created` | `appended` | `replaced` | `unchanged` | `drifted`); `CLAUDE.md`'s pointer state
is reported separately as `claudeMd` (`created` | `pointer-added` | `unchanged` |
`migrated` | `drifted` — the last two only for a legacy block: it is removed and a new
render planted, only under `--force`; bytes outside the markers are preserved). `--diff`
(`diffGrounding`, TASK-0157) prints a `git diff --no-index` of each on-disk block against the
new render, sharing name, version and peer resolution with a real run, writes nothing under
the root and exits 0. It also gitignores `.handoff/` (the [[handoff-protocol]] transport — tracked or
local-only, below), and stamps the `.pdlc` sentinel — a JSON record of version + resolved
name + peer choices + mode that fresh-vs-update keys on. Two load-bearing properties: the
sentinel never advances past an unconfirmed drifted `agentsMd` or `claudeMd`; `--check`
writes nothing and exits 1 while planting is pending (the skill's output gate).

Since 0.64.0 (spec 066) that failing path prints its **remedy** on stderr, not just the state
(`drifted`) — a gate not naming the fix is half a gate ([[gates-convention]]). Two variants,
since the states need different first steps: a `drifted` footprint must be diffed (`--diff`) before
anyone consents to losing it, a merely-behind one just needs the plant run; both name
`pdlc:bootstrap`, `--force`, `docs/releasing.md`. `--check` stays read-only (every write is
`!check`-guarded), and this repo now runs it in `ci.yml` — the surface that makes that exit
code mean something ([[release-pipeline]]).

Since 0.23.0 absent peers leave a **deterministic trace** (TASK-43 #1: omission stays the
opt-out, never silent) — `peersOmitted` in the sentinel plus one stderr notice per omitted
peer naming its stripped block. It derives from the peer choices, so a same-peers re-plant
stays `unchanged`.

Since 0.26.0 the rendered PROJECT_NAME stops trusting `basename(root)` (TASK-43 #2: a
worktree plant otherwise bakes the worktree's name into the heading, spuriously drifting the
real root). Ladder: `--name` > the sentinel-recorded name > a worktree's PRIMARY checkout
basename (its `gitdir:` pointer) > `basename(root)`. The recorded `name` is **sticky** — a
re-plant from a differently-named checkout stays `unchanged`, which is also what keeps the CI
gate from firing on a renamed `actions/checkout` directory; only `--name` changes it, as
honest drift. Legacy sentinels missing either field are never rewritten to gain it.


## Peer utilities are first-class, not assumed

Backlog.md, GitHub Spec Kit, and Jira are **officially supported peers**. Backlog.md and
Spec Kit are detected by CLI (`backlog`, `specify`); Jira differs **in kind** — no CLI to
detect, so availability means the Atlassian MCP server's tools are present, never
`command -v`. Absent a CLI peer the skill recommends installation (the plant's trace is the
durable record); present, it asks opt-in and runs its init (`backlog init --defaults
--no-agent-instructions` / `specify init --here`) or, for Jira, resolves `cloudId`/`projectKey` by discovery, skipping if already
initialized. **Backlog.md and Jira are mutually exclusive** — one board, singular (design
invariant 2) — so `plant.mjs` throws naming that reason. Opt-ins select which convention
blocks render, recorded in `.pdlc`; an update re-presents them as defaults.

## Backlog.md version floor (2.0.0, bootstrap 0.19.0, TASK-0157)

Only when the backlog peer is opted in, bootstrap runs `scripts/backlog-floor.mjs` before any
write. Its sole backlog command is `backlog --version`, compared numerically with
`MINIMUM_VERSION` (`2.0.5`; a prerelease of it is below). It reports `binary.state`
(`absent` | `below-floor` | `ok` | `unreadable`) and `board.data` (`none` | `1.x` | `2.x` |
`unknown`), the latter from the config files alone (`backlog/config.yml`,
`.backlog/config.yml`, `backlog.config.yml`; a top-level `backlog_data_version:` means 2.x).
Exit codes follow the binary: 0 ok, 1 below-floor or unreadable, 3 absent, 2 usage.
The skill asks root, peers, planting mode and root-guard before any init or write. Below the
floor bootstrap stops. `none` gets the init above (no `CLAUDE.md` block). `1.x` migrates only
after consent (`backlog doctor`, with a consented `doctor --fix` for duplicate IDs, then
`backlog task list --plain --max-count 1`), and a "no" stops bootstrap before any plant. Git
is the restore point only when the config is tracked and `git ls-files --others` (board
directory, root `AGENTS.md`, `CLAUDE.md`) lists
nothing; otherwise a `diff -r`-verified backup outside the repo.
`unknown` asks, never inits. Drift consent runs `--diff` and rescues user text first.
`plant.mjs` and the gates never call `backlog`; `test/backlog-floor.test.mjs` covers the floor
script and `plant.mjs`.

## Local-only planting mode — tracked vs. guest (spec 060)

By default artifacts land tracked and `.handoff/` joins `.gitignore` via `ensureGitignore`
([[installer]]) — wrong for a repo the operator is a **guest** in, not owns. `--local-only`
(bootstrap 0.13.0) redirects the footprint into `<gitdir>/info/exclude` via `ensureExclude`
instead — per-clone, never committed. The skill offers rather than assumes (recommended when
the tracked tree shows no prior PDLC adoption; update defaults to the sentinel's choice).

`excludeSet({ peers, hooks })` scopes the excluded lines to exactly what was opted into
(`/backlog/` and `/.specify/` per peer, the `.claude/` settings+hooks pair per hook) on top of
the always-on footprint — never the whole possible set. `plant()` writes it **first** (R3), so
there is never a dirty working tree for a beat. `gitignore`/`exclude` are complementary report
fields (one `skipped` per mode); `exclude: "no-git"` surfaces [[installer]]'s pre-init
degradation (R6), leaving `--check` pending until a re-plant once the repo exists.

The sentinel records `localOnly` (absent-tolerant like `name`/`hooks`). A **mode switch** —
sentinel vs. requested mode disagreeing — is drift on its own `modeSwitch` field
(`none`|`drifted`|`applied`), diagnosable apart from `agentsMd: "drifted"` (block content,
not mode) or `claudeMd: "drifted"` (the legacy-migration case); unconfirmed it doesn't
advance, and `--force` is the consent path drift already needs — no migration command.

## Two opt-in PreToolUse hooks

Since 0.53.0 (bootstrap 0.10.0) bootstrap can plant a hardened **root-guard `PreToolUse`
hook** (spec 051 / TASK-101) enforcing root-read-only + worktree-only — the suite's **first**
`PreToolUse` hook (every other is an advisory Stop gate via [[gate-runner]]), a shape that
hard-blocks a tool call (exit 2). `--hook root-guard` copies BOTH `root-guard-hook.mjs` and
`shell-scan.mjs` into `.claude/hooks/` plus two merged `PreToolUse` entries into
`.claude/settings.json` — **opt-in, never default-on**, recorded in `.pdlc`'s `hooks`.

A second dual-use entry, `pdlc/scripts/pdlc.mjs`, sits beside `plant.mjs`: see [[ports-chassis]].

Since 0.63.2 (spec 064) a **second** planted hook, `read-size-gate.mjs`, denies Read/Bash
reads over a configurable line threshold (default 500), redirecting to capsule-first loading
or `defaultTier` Agent dispatch. Same posture, plus its own kill-switch
(`PRAXIS_READ_GATE_OFF=1`, required for grounding-wiki/design-rounds passes) and no
`plant.mjs` automation yet — wired by hand. Full policy: `pdlc/README.md`,
`pdlc/hooks/README-read-size-gate.md`.

## What it deliberately does not do

Phase separation ([[skill-patterns]]) holds: bootstrap creates no `docs/wiki/`
([[grounding-wiki-plugin]]) and no `docs/course/` ([[codebase-to-course-plugin]]), and never
invokes sibling skills — it sets the table and hands off. No **Stop** hook either: pdlc has
no lifecycle of its own, the wired-in plugins bring their own gates ([[gates-convention]]),
and its shipped enforcement is the two hooks above.
