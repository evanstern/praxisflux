# praxisflux

A Claude Code **plugin marketplace** that unifies a set of composable knowledge-work
plugins on one shared Node chassis. The plugins form a **research → teach → build** loop:
each is independently installable, aware of the others, and composes only through files +
gates — never by calling each other directly.

> Status: **under construction.** The plan lives in Backlog (`backlog task list --exclude-status Done --plain --max-count 1000`).
> Eleven plugins are registered in the marketplace — the table below is the catalog. This repo
> is the unification target for the standalone `research` skills, the `educate` plugin, and
> the `codebase-to-course` skill.

## Plugins

The **Enforcement** column states each plugin's actual gate wiring. Local Stop hooks are
**advisory and opt-in by design** — they run only where the plugin is installed and `node`
resolves; the **authoritative** enforcement point is CI (the composite action /
[`@praxisflux/gates`](docs/consuming-gates.md)). The delivered tenet: **gates make dishonest
status expensive locally and impossible in CI.** The one hard-blocking local surface is the
exception that proves the rule: `pdlc`'s **opt-in** root-guard `PreToolUse` hook (spec 051),
which a host adopting worktree-only discipline can plant to block root-checkout commits — off
by default, so the advisory-local / authoritative-CI split holds everywhere it is not opted in.

| Plugin | Role | Enforcement | Placement |
|---|---|---|---|
| **research** | Gather cited facts into an isolated, interlinked Markdown "thinking vault" branch (EMBED → QUERY → RENDER). Neutral notes, then opinionated analysis, then an optional rendered page. | Stop hook (advisory): vault self-containment. | **Drop-anywhere** — a vault can live in any folder. |
| **grounding-wiki** | Build and maintain a **code-grounded corpus** (`docs/wiki/`) for a codebase: per-concept notes pinned to the content (blob) sha of each source they describe, a freshness gate, and an in-place update loop. | CLI/CI gate only (`wiki-freshness`); no Stop hook. | **Runs on a target codebase.** |
| **educate** | Turn a folder into a Socratic learning project: teach, author a build SPEC, and gate each lesson `done` on auditable artifacts. | Stop hook (advisory): lesson Definition-of-Done. | **Favored home folder** (detected via a `topics/` marker). |
| **build** | Implement a SPEC handed off via `.handoff/` (`/build:implement`): build it, verify by exercising the result, and return findings for the lesson to fold back in. Skill-only plugin — no gates of its own; the round trip is enforced on the educate side. | Skill-only: none. | Runs where the work is. |
| **codebase-to-course** | Turn any codebase into an interactive single-page HTML course for non-technical learners. Reads a grounded corpus (`docs/wiki/`) as its primary analysis input when present; output gated on the chassis. | CLI/CI gate only (`course`); no Stop hook. | **Runs on a target codebase** (course lands in `docs/course/`). |
| **spec-bridge** | A kanban view over GitHub Spec Kit specs: link a task to a spec dir, sync status one-way from spec artifacts, gate "status can't exceed proven artifacts". Backlog.md or **Jira** — a Jira host adds `board-sync`, which projects the board into the `.board/links.json` mirror the gate reads (MCP-backed, because that projection cannot be recomputed offline). | Stop hook (advisory) + CI gate (`spec-bridge`). | **Runs on a project with `specs/` plus a board — `backlog/`, or `.board.json` naming a provider.** |
| **pdlc** | Bootstrap, then run, the praxis development lifecycle across five skills: `bootstrap` plants the always-on PDLC grounding (a marked `AGENTS.md` block, with a `CLAUDE.md` pointer) and gitignores the `.handoff/` transport — tracked (`.gitignore`) by default, or, for a repo the operator is a guest in rather than owns, **local-only** (`--local-only`: the footprint lands in `.git/info/exclude` instead of tracked files, `git status` stays clean) — and opts into the supported peer utilities (Backlog.md, Spec Kit, Jira — Backlog.md and Jira mutually exclusive) — running their inits on opt-in. A Backlog.md host needs **Backlog.md 2.0.5 or later**: bootstrap stops below it and migrates 1.x board data only after consent ([2.0.0 migration](docs/releasing.md)); `sweep` runs a set of board tasks through the whole lifecycle via an operator-signed-off runbook (parallel lanes, serial merges); `design-rounds` handles work whose deliverable is not knowable until an operator has seen options and picked one, running comparable rounds to a decision record and a spec written against the choice; `refactor-triage` triages the swept result for debt and drift and cards accepted findings back onto the board; `pr-review-sweep` works a GitHub PR review — triage each comment, card the fixes and deferrals, sweep the fixes, reply on the threads. | Skill-only for the lifecycle, plus an **opt-in** root-guard `PreToolUse` hook `bootstrap` can plant into a host (hard-blocks root-checkout commits outside the `backlog/` carve-out; off by default). | **Runs on any project folder** (stamps a `.pdlc` sentinel). |
| **team-review** | Lead-engineer-plus-team architecture review via parallel subagents: one consolidated, evidence-backed report, proven by a read-only output gate (sections + resolving citations + target untouched). | Stop hook (advisory): in-flight run gate. | **Caller-supplied target** — reviews a repo the caller names; state stays at the invoking root. |
| **reorient** | Corpus-grounded reorientation loop: N parallel evaluator subagents judge research branches under a stated lens against the project's wiki and board, the operator steers between rounds, evaluators cross-ground, and one synthesis lands as board moves — proven by an output gate (per-branch analyses + merged synthesis). | Stop hook (advisory): in-flight run gate. | **Runs on the project it reorients** — run state at the invoking root; vault/wiki/board grounding auto-detected, each optional. |
| **explainer** | Build cited, house-style HTML explainers — PR explainers, architecture sites, decision briefings, onboarding guides — from an interview, gathered facts (grounding wiki first when `docs/wiki/` exists), an approved outline, and parallel page-writers; a read-only check suite (`gates/check.mjs`) plus an independent fact-checker blocks a broken publish, and `/explain-answer` answers artifact comment threads from the same facts. | Stop hook (advisory): built `dist/` pages stay self-contained. | **Favored home** — artifacts live in `docs/explainers/<name>/`; `plant` lands a marked `AGENTS.md` block (with a `CLAUDE.md` pointer). |
| **architecture-explorer** | Build an interactive architecture explorer for a mixed audience from design docs, code, transcripts or an interview: an isometric Overview map, Intermediate, Technical and System diagrams (System downloads for draw.io or as PNG), a "Watch a request" tour and a glossary. After intake, briefed subagents work through six phases: model (confirmed by the user), content/diagrams/links/tour/images, site and glossary, verification, up to three fix rounds, and delivery (local folder, optionally a claude.ai artifact). Illustrations come from a local ComfyUI server, Codex CLI, the OpenAI or Gemini image APIs, another local tool, or plain SVG icons. | Skill-only: no Stop hook. The skill runs a read-only output gate (`gates/cli.mjs`) that fails a built site loading anything from an external host. | **Caller-supplied target** — reads the sources the caller names and writes only inside the caller-named output folder. |

## The loop

Two grounding sources — `research` (external topics) and `grounding-wiki` (a codebase) — feed the
teach → build loop:

```
research (topics) ─┐
                   ├─grounding─▶ educate ──SPEC──▶ build ──findings──▶ educate (revise)
grounding-wiki ────┘             (teach)          (implement)          (fold in)
   (codebase)  └──corpus──▶ codebase-to-course (interactive course in docs/course/)
```

## Shared chassis (`lib/`)

Zero-dependency Node modules, canonical at repo root and vendored into each plugin as a real,
committed copy (`scripts/sync-lib.mjs` stamps the copies; edit `lib/` then run it):
`project-root` · `gate-runner` (Stop hook) · `markdown` · `selfcontained` (HTML) ·
`lifecycle` · `installer` · `handoff` (`.handoff/` transport) · `dates` · `template` ·
`spec-derive` (Spec Kit → kanban state) · `spec-source` (working-tree/git-ref resolver for spec
dirs) · `cli` (symlink-safe run-as-CLI guard) · `board-mirror` (tracked `.board/links.json`
board mirror: schema, read/write, validate) · `structured-offload` (schema-validated,
fail-soft calls to a local model) · `port-registry` (pdlc ports chassis: port/adapter
registration and resolve) · `pdlc-config` (pdlc ports chassis: `.pdlc.json` adapter
configurator) · `receipts` (pdlc ports chassis: byte-deterministic `.<port-dir>/<noun>.json`
read/write/check, `docs/receipts.md`) · `contract-harness` (pdlc ports chassis: one
assertion suite run against every port adapter) · `credentials` (pdlc ports chassis:
resolve a forge token via `git credential fill` then env vars, never a prompt).

The ports chassis' driving side is `pdlc/scripts/pdlc.mjs` (dual-use CLI, `runAsCli`):
`node pdlc/scripts/pdlc.mjs doctor` prints JSON naming every registered port, its resolved
adapter and how it was chosen (config/detected/none), and whether it can run here. No port
is registered yet — `lib/ports/*.mjs` and `lib/adapters/**` land in TASK-0139..0142.

## Principles

The foundational ("101") rules are stated canonically in
[`docs/principles.md`](docs/principles.md) and planted into every bootstrapped project's
always-on grounding:

- **Artifact-grounded action (P1)** — never act without leaving a durable paper trail
  and/or gating against real physical evidence; artifacts are the only currency of state
  and decision.
- **One TASK, one PR (P2)** — a top-level task maps 1:1 to a PR; subtasks (any system's
  spelling of them) never get their own PR — they ride the parent task's branch.

Suite-design principles:

- **Shared plumbing, domain-specific content** — plugins share the chassis, not their vocabularies.
- **Phase-separated skills** that know nothing of each other; they compose through files + gates.
- **Plant a project `AGENTS.md`, with a `CLAUDE.md` pointer** — a plugin has no always-on
  slot, so it installs one.
- **Gates enforce "status can't exceed proven artifacts"** — with a deliberate enforcement
  split: local Stop hooks are advisory/opt-in (they float with plugin updates and skip when
  `node` is absent, after a one-time notice); CI at a pinned release is authoritative.
  Dishonest status is expensive locally, impossible in CI.
- **Handoffs** ride a shared transport (gitignored `.handoff/` payloads, evidence in tracked
  state); payload schemas stay plugin-specific.

## Docs

- [`docs/principles.md`](docs/principles.md) — the foundational ("101") praxis principles:
  artifact-grounded action and one-TASK-one-PR, stated task-system-agnostically; the
  upstream source downstream constitutions reference.
- [`docs/skill-patterns.md`](docs/skill-patterns.md) — how to author a plugin/skill in this suite
  (the shared patterns; read before adding a plugin).
- [`docs/handoff-protocol.md`](docs/handoff-protocol.md) — the inter-plugin handoff transport.
- [`docs/headless-runner.md`](docs/headless-runner.md) — run a skill non-interactively
  (`claude -p`), gate-verified: the agent-node recipe for orchestrators, with the
  headless-readiness checklist.
- [`docs/orchestration/`](docs/orchestration/) — the n8n pilot (workflow, runner service,
  run log) and the orchestrator findings: the praxisflux flow under external orchestration
  with humans only at the approval seam.
- [`docs/consuming-gates.md`](docs/consuming-gates.md) — run the gates in another repo's CI via
  the composite action (`uses: evanstern/praxisflux@v<version>`) or anywhere via
  `npx @praxisflux/gates`.

## Install

Every surface below is public — the repo and the
[`@praxisflux/gates`](https://www.npmjs.com/package/@praxisflux/gates) npm package need no
special access.

**Claude Code marketplace** (the primary surface) — from GitHub or a local clone:

```
/plugin marketplace add evanstern/praxisflux     # or: /plugin marketplace add /path/to/praxisflux
/plugin install research@praxisflux
/plugin install grounding-wiki@praxisflux
/plugin install educate@praxisflux
/plugin install build@praxisflux
/plugin install codebase-to-course@praxisflux
/plugin install spec-bridge@praxisflux
/plugin install pdlc@praxisflux
/plugin install team-review@praxisflux
/plugin install reorient@praxisflux
/plugin install explainer@praxisflux
/plugin install architecture-explorer@praxisflux
```

Each plugin is independently installable — take only the legs of the loop you need. Each
plugin ships a real, committed copy of `lib/` (no symlink to dereference), so a plain copy
into Claude Code's cache is already self-contained; CI proves that path end-to-end on every
PR (`test/install-path.test.mjs` spawns each plugin's Stop hook the way Claude Code does, and
also simulates a symlink-unaware marketplace extraction, asserting the gates fire from both).
Note that installing buys you the **advisory** half of enforcement — the Stop hooks listed in
the table above, which nudge as you work; authoritative enforcement is the CI surface
([`docs/consuming-gates.md`](docs/consuming-gates.md)), which needs no install at all.

**Per-plugin zips** — each GitHub Release `v<version>` attaches `<plugin>-v<version>.zip`,
packaged by `scripts/build.mjs`, self-contained.

**Gates only, no install** — enforce the gates in any repo's CI via the composite action
(`uses: evanstern/praxisflux@v<version>`) or anywhere Node runs via `npx @praxisflux/gates`;
see [`docs/consuming-gates.md`](docs/consuming-gates.md).

### Platform support

macOS and Linux are supported. **Native Windows is explicitly out of scope** (owner decision,
2026-07-23): the Stop-hook shims are bash, so a native-Windows install would get gates that are
silently absent — the exact failure mode this suite exists to prevent, so we decline to ship
it rather than ship it broken. Windows users should run under WSL, where everything behaves as
on Linux. Revisiting this means a tested PowerShell/cmd shim path, not a doc edit.

Every merge to `main` publishes a GitHub Release `v<version>` (the marketplace version) with a
self-contained zip per plugin (`<plugin>-v<version>.zip`) — versioned snapshots for installing
without the marketplace, or for pinning. The pipeline is documented in
[`docs/releasing.md`](docs/releasing.md).

Other repos can enforce the gates without installing anything: the repo doubles as a
composite GitHub Action pinned by the same release tags, and each release also publishes the
gate CLI to npm as `@praxisflux/gates` (same version) for non-GitHub CI and local one-offs — see
[`docs/consuming-gates.md`](docs/consuming-gates.md).
