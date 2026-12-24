---
name: bootstrap
version: 0.19.0
description: Bootstrap a NEW or EXISTING project folder for the praxis development lifecycle (PDLC), OR update an already-bootstrapped one after a plugin upgrade. Use when the user wants to set up praxisflux in a project, says "bootstrap this project for praxis/PDLC", "init the praxis lifecycle here", "wire this repo for grounding-wiki/spec-bridge/codebase-to-course", or asks how to get a folder ready for the plugin suite. Plants the always-on PDLC grounding (AGENTS.md block, with a CLAUDE.md pointer so Claude Code loads the same bytes), gitignores the .handoff/ transport, and handles the officially supported peer utilities — Backlog.md, GitHub Spec Kit, and Jira (mutually exclusive with Backlog.md) — recommending installation/connection when absent and offering opt-in (running their inits, or discovering Jira's site coordinates) when present. Also offers local-only planting mode (--local-only) for a repo the operator is a guest in, not a project we own — PDLC's footprint lands in .git/info/exclude instead of tracked files.
---

# pdlc:bootstrap — stamp a project for the praxis development lifecycle

This skill turns any folder — brand-new and empty, or an existing codebase with history and
its own `AGENTS.md` or `CLAUDE.md` — into a **PDLC project**: one whose always-on context
knows the praxisflux loop, each plugin's role, the gates principle, and the `.handoff/`
transport. It is the suite-level answer to "a plugin has no always-on slot": instead of
bundling always-on context, plant it.

**`AGENTS.md` is the load-bearing file, not `CLAUDE.md`.** Codex, Cursor, Copilot, Gemini
CLI, opencode and the other harnesses read `AGENTS.md` and never `CLAUDE.md` — planting the
grounding only into `CLAUDE.md` would give every non-Claude-Code harness none of the loop,
rules, tier doctrine or peer blocks, silently. So the grounding block lands in
`<root>/AGENTS.md`, and `<root>/CLAUDE.md` becomes a thin pointer whose first line is exactly
`@AGENTS.md` — Claude Code expands that import, so a Claude Code session loads the exact same
grounding bytes it always has. A symlink and Claude Code's own AGENTS.md fallback are both
rejected as the mechanism (the former fails silently on `core.symlinks=false`, the latter is
toggleable and absent on Bedrock/Vertex/Foundry) — the pointer is the only path that is both
universal and honest.

Everything it plants rides inside `<!-- pdlc:grounding BEGIN/END -->` markers, so it composes
with an existing `AGENTS.md` (appended, never clobbered) and can be refreshed wholesale on
update. A host still carrying the pre-074 CLAUDE.md-resident block migrates on re-plant —
honest drift needing `--force`. The old block is replaced by a new render in `AGENTS.md`, so
text added inside it is deleted unless it is rescued first (**Plant**, step 3). Text outside
the markers stays in `CLAUDE.md`, below the new pointer. The
heavy lifting is deterministic — `scripts/plant.mjs` on the chassis (`lib/installer.mjs` +
`lib/template.mjs`) — this skill's job is the judgment around it.

## What it does NOT do

- It does **not** run sibling skills or create their outputs. No `docs/wiki/` (that's
  `/grounding-wiki:wiki-build`), no `docs/course/` (codebase-to-course), no lessons
  (educate has its own `educate:start`). Bootstrap sets the table and **hands off**.
- It does **not** copy `plant.mjs` or any gate into the project — scripts live in the plugin
  and are run as `${CLAUDE_PLUGIN_ROOT}/scripts/plant.mjs`.

## Precondition gate

1. **Pick the project root.** Ask the user where (default: the current working directory),
   unless the user already named the project. Call it `<root>`. It may be empty or an existing project — both are supported.
2. **Detect the mode.** `<root>/.pdlc` exists → **update** (re-bootstrap after a plugin
   upgrade, or changing peer opt-ins; read the file — it records the previous choices).
   Absent → **fresh** (even if the folder already has code and an `AGENTS.md` or `CLAUDE.md`).
   **On update, if `<root>/docs/wiki/INDEX.md` exists**, run
   `node <grounding-wiki-plugin-root>/scripts/migrate-pins.mjs --check <root> docs/wiki` and
   report the result: exit 0 means the corpus is already on blob pins; exit 1 names the
   legacy-note count — tell the operator and point at `/grounding-wiki:wiki-update` (or the
   script directly) to migrate before the next squash merge.
3. If `<root>` is not a git repository, say so and continue — planting still works; the
   `.gitignore` entry becomes meaningful once they `git init`. **Local-only mode degrades the
   same way, one step further:** `.git/info/exclude` cannot exist before `.git/` does, so
   there is nothing to write to yet. Say so plainly — the plant step reports `exclude:
   "no-git"` rather than fabricate a `.git` dir — and name `git init` as the next step; a
   re-plant afterwards lands the exclude lines for real.

## Order of work

1. Ask these questions before any init or write: project root, peers, planting mode, and
   root-guard hook. One message may hold all of them.
2. Check the Backlog.md version.
3. Check for the Backlog.md MCP entry.
4. Repair and migrate 1.x board data, each after consent.
5. Set up the opted peers.
6. Plant, then plant the model tiers.

Ask for MCP removal, migration consent and drift consent when you reach them.

## Peer utilities — Backlog.md, Spec Kit, and Jira

Backlog.md (task board), GitHub Spec Kit (spec-driven development), and Jira (task board)
are **officially supported peer utilities** of the PDLC — spec-bridge exists to join
Backlog.md and Spec Kit; Jira is a board in its own right. Handle each:

1. **Detect:** `command -v backlog` and `command -v specify` for the two CLI peers. Jira
   differs **in kind, not degree**: there is no CLI to detect, and telling an operator to
   install a Jira CLI would be telling them to install something that does not exist.
   Jira's availability is **MCP tool presence**: the Atlassian MCP server's tools
   (`mcp__…__getAccessibleAtlassianResources` etc.) are in this session. Do not call a tool or
   a shell command to detect it.
2. **Absent →** tell the user it is an officially supported peer and recommend installing
   or connecting:
   - Backlog.md (2.0.5 or later): `npm i -g backlog.md@latest`
   - Spec Kit: `uv tool install specify-cli --from git+https://github.com/github/spec-kit.git`
   - Jira: connect the Atlassian MCP server (host-specific; there is no package to install).
     Do not recommend it when the Backlog.md peer is opted in or recorded in `.pdlc`.
   Offer to wait while they install/connect (re-run detection afterwards); declining is fine
   — the grounding is planted without that peer's block and opting in later is one re-run
   away. Either way the outcome is deterministically traced, not left to this conversation:
   `plant.mjs` records every known-but-not-opted-in peer in the `.pdlc` sentinel's
   `peersOmitted` field and prints a one-line stderr notice per omitted peer naming its
   stripped `pdlc:peer:<name>` block. Point the user at that trace as the durable record
   of what the grounding does NOT carry.
3. **Present →** ask whether to opt this project in (one question per peer; in update mode,
   present the previous choice from `.pdlc` as the default).
4. **Refuse `backlog` + `jira` together.** They are mutually exclusive — one board, one
   plan of record (design invariant 2: `.board.json`'s `provider` is singular). If the
   operator asks for both, decline and say why, the same message `plant.mjs` throws:
   *"peers backlog and jira are mutually exclusive — one board is the plan of record."*
   Ask which one is authoritative for this project instead of silently picking.
5. **Check Backlog.md — only when the backlog peer is opted in.** A kept choice from `.pdlc`
   counts as opted in. Never run this step for a Jira host or a host without Backlog.md.
   - Run `node ${CLAUDE_PLUGIN_ROOT}/scripts/backlog-floor.mjs --root <root>`.
   - The script runs only `backlog --version`. It writes nothing.
   - **Stop** means: end bootstrap, with no init and no plant. The operator re-runs when ready,
     or drops the peer.
   - **Drop the peer** means: continue without `--peer backlog`. Warn that planting then strips
     an existing `pdlc:peer:backlog` block.
   - Read `binary.state` in its JSON output:
     - `ok`: continue.
     - `absent`: follow step 2. A decline there drops the peer.
     - `below-floor` or `unreadable`: show the `upgrade` field and `binary.reason`. Warn that the
       binary is machine-wide. Then **stop**.
   - When `binary.state` is `ok`, read `board.data`:
     - `none` or `2.x`: continue.
     - `unknown`: show `board.reason` and ask the operator to repair the board files. Never run
       init. After a repair, run step 5 again. Without a repair, **stop**.
     - `1.x`: do step 6, then follow **Migrate 1.x board data** below, before step 7.
6. **Unwire the Backlog.md MCP server — only when the backlog peer is opted in.** Backlog.md
   2.x removed its MCP server. An earlier bootstrap version wired it at local scope. Never wire
   it again. Removal does not depend on the migration answer.
   - Run this step in update mode and in
     `--local-only` mode too.
   - If `command -v claude` fails, skip and report `backlog MCP: not checked (no claude CLI)`.
     Never fail bootstrap for this. Other harnesses use this skill.
   - From `<root>`, run `claude mcp get backlog`. A nonzero exit means nothing is wired.
   - Do not treat exit 0 as proof of health. `claude mcp get` exits 0 when the server fails
     to connect.
   - `claude mcp get` can start `backlog mcp start`. On 2.0.5 that command exits and leaves
     board data unchanged, so it is safe before a migration decision.
   - The entry is bootstrap's only when all three match. The scope is local
     (`Scope: Local config`). The command is `backlog`. The args are `mcp start`.
   - Leave every other entry alone. Report its scope.
   - For a matching entry, ask the operator whether to remove it.
   - Only after a yes, run `claude mcp remove backlog -s local` from `<root>`.
   - After a no, leave the entry, report it as left in place, and continue.
7. **Set up each opted peer.** Set up Backlog.md first.
   - **Backlog.md:** when `board.data` is `none`, run `board:init` (`docs/board-verbs.md`).
     From `<root>`, run `backlog init "<project name>" --defaults --no-agent-instructions`.
     The planted block already points to `backlog agent-instructions`. Without the flag, init
     adds the CLI's `BACKLOG.MD GUIDELINES` block to `CLAUDE.md`, which must stay a pointer.
     Otherwise skip init.
   - **Spec Kit:** if `<root>/.specify/` already exists, skip. Otherwise check
     `specify init --help` and run its init for **the current directory** with the
     **claude** assistant option (e.g. `specify init --here --ai claude`).
   - **Jira:** **discover, don't ask** — the same posture the skill already takes for the
     SDLC pipeline's Jira fields. Resolve each coordinate with a tool call instead of asking
     the operator to type an id:
     - `cloudId` ← `mcp__…__getAccessibleAtlassianResources`
     - `projectKey` ← `mcp__…__getVisibleJiraProjects`
     - `issueTypeName` ← `mcp__…__getJiraProjectIssueTypesMetadata`
     - the account id backing `defaultAssignee: "self"` ← `mcp__…__atlassianUserInfo`
     Confirm the resolved project/site with the operator (a discovery call can still return
     more than one candidate), then write `<root>/.board.json`. **Only when absent** — it is
     the operator's file, exactly like `.claude/model-tiers.json`: a re-run must never
     revert a value the operator hand-edited. If `.board.json` already exists, skip and
     report what it already says.
8. Peer opt-ins decide which convention blocks the planted grounding carries — that wiring
   happens in the plant step via `--peer` flags.

### Migrate 1.x board data

Backlog.md 2.x migrates 1.x data in place on most commands, and often prints nothing.
Never run a migrating command before the operator agrees.

These commands do not migrate: `command -v backlog`, `backlog --version`, `backlog doctor`,
`backlog doctor --fix`, `backlog --help`, and `claude mcp get backlog`. `doctor --fix` renames
files, so it needs its own consent (step 4). Every other `backlog` command can migrate.
`agent-instructions`, `config list`, `init` and `task list` do.

1. Find the board directory. It is `backlog/` or `.backlog/`, beside its `config.yml`. With a
   root `backlog.config.yml`, read its `backlog_directory` key.
2. Choose the restore point. Git is the restore point only if both of these are true.
   Otherwise, a backup is the restore point.
   - `git ls-files <board.config>` prints the path.
   - `git ls-files --others -- <board dir> AGENTS.md CLAUDE.md` prints nothing. It lists
     untracked and ignored files. An absent file prints nothing.
3. Check for uncommitted work. If the check prints anything, ask the operator to commit first.
   - Git restore point: run `git status --porcelain`.
   - Backup restore point: run `git status --porcelain --untracked-files=no`. Skip this check
     outside a git repo.
4. Run `backlog doctor`. If it exits 0, continue with step 5. Otherwise:
   1. Show its output.
   2. If it reports no duplicate ID, **stop**.
   3. Ask to run `backlog doctor --fix --yes`. Say that it renames duplicate IDs. With a git
      restore point, say in the same question that a commit follows, on which branch
      (`git branch --show-current`), and whether project rules forbid commits in this checkout.
      The operator chooses. After a no, **stop**.
   4. With a backup restore point, make a backup first (step 7).
   5. Run it. Review the renamed files. Tell the operator which card kept the old ID and which
      card was renamed.
   6. With a git restore point, commit the repair on its own.
   7. For each old ID, run `git grep -n -i -w "<old ID>"`. Doctor reports references inside the
      board only. `git grep` skips untracked files.
   8. Show the matches to the operator now. The operator decides which task each one means.
   9. Run `backlog doctor` again. If it still fails, **stop**. Otherwise continue with step 5.
5. Ask the operator whether to migrate now. Say all of this:
   - Backlog.md rewrites board data in place.
   - It refreshes any `BACKLOG.MD GUIDELINES` block in `AGENTS.md` or `CLAUDE.md`. This is the
     CLI's own block, not `pdlc:peer:backlog`.
   - The restore point. For a backup, name the directory you will make in step 7.
   - Whether a commit follows, and on which branch (`git branch --show-current`).
   - Every other worktree of this repo needs the migrated data before it runs `backlog`.
   - Ask the operator to confirm that no other session or sweep lane is live.
   - If the project's own rules forbid commits in this checkout, say so. The operator chooses.
   - A no ends bootstrap, and nothing is planted.
6. After a no, run no other `backlog` command and **stop**.
7. With a backup restore point, make the backup:
   - Make a new directory outside the repo. Do not use a temporary directory. A backup made
     before a repair (step 4) does not count here.
   - Copy into it the board directory and the config file. Keep their relative paths.
   - Copy each `AGENTS.md` and `CLAUDE.md` that git does not track.
   - Run `diff -r` between each original and its copy. If it prints anything, do not migrate.
   - Tell the operator the backup path before you migrate. Never delete the backup.
8. Run `backlog task list --plain --max-count 1`. Run no other `backlog` command first.
9. Review the change.
   - Git restore point: review `git status` and `git diff`.
   - Backup restore point: run `diff -r` against the backup. `git status` cannot show untracked
     or excluded changes. Run `git diff` too, for tracked files.
10. If git tracks the board config, commit the tracked changes on their own, unless the
    operator chose otherwise in step 5.

## Root-guard hook — opt-in enforcement (advanced)

A host that has adopted the **root-read-only + worktree-only** workflow doctrine (this repo
and promptworld both mandate it) can opt into the hardened **root-guard `PreToolUse` hook**:
a hard blocker that stops root-checkout commits outside the `backlog/` board-sync carve-out,
plus rebase/force-push repo-wide (see `pdlc/README.md` for the full policy and the promptworld
divergence). It is the suite's first `PreToolUse` hook, so treat it like a peer opt-in, **not
a default**:

1. **Offer, do not assume.** Ask whether to install it, with the other first questions
   (default **no** on a fresh host; in update mode, present the previous choice from `.pdlc`'s `hooks` array). A hard blocker
   that forbids ordinary root commits is wrong for any host that has not adopted worktree
   discipline — wiring it by default would break bootstrap's "safe to install anywhere"
   property.
2. **On opt-in, pass `--hook root-guard`** to the plant step. That copies **both**
   `root-guard-hook.mjs` and its scanner `shell-scan.mjs` into `<root>/.claude/hooks/` and
   merges two `PreToolUse` entries (Bash → `pre-bash`, Write|Edit|NotebookEdit → `pre-write`)
   into `<root>/.claude/settings.json`, preserving any hooks already there. The choice is
   recorded in `.pdlc` under `hooks`.
3. **There is no bypass flag by design.** Tell the user emergencies go through them editing
   the hook config in `.claude/settings.json`, visibly.

## Planting mode — tracked vs. local-only (opt-in)

By default every artifact this skill plants — `AGENTS.md`, `CLAUDE.md`, `.pdlc`, `.claude/agents/`,
`model-tiers.json`, and (if opted in) `backlog/`, `.specify/`, the root-guard hook files —
lands as ordinary tracked files, and `.handoff/` joins the host's own tracked `.gitignore`.
That is right when the operator running this skill **owns** the project. It is wrong when
PDLC is a tool brought to a repo shared with a team that has not adopted it: committing
PDLC's files — or even a `.gitignore` line naming them — makes every teammate's `git status`
and every fresh clone PDLC-shaped without their consent. Treat this like the root-guard hook:
a real choice with a real default, not a flag you have to already know exists.

1. **Offer, do not assume.** With the other first questions, ask which this is:
   **a project we own** (tracked planting — today's default) or **a repo we are a guest in** (local-only). In update mode, present the
   previous choice recorded in `.pdlc`'s `localOnly` field as the default.
2. **Recommend from what is observable**, don't just ask blind: a repo whose remote/tracked
   tree shows no prior PDLC adoption (no `.pdlc`, no `pdlc:grounding` marker in a tracked
   `AGENTS.md`) is the guest case — lean local-only. A repo that already carries tracked PDLC
   artifacts is presumably one the operator owns — lean tracked.
3. **On opt-in, pass `--local-only`** to the plant step. That sends the scoped exclude set
   (`excludeSet` in `plant.mjs` — peer- and hook-conditional, only what was actually opted
   into) to `.git/info/exclude`, which is per-clone and never committed, instead of
   `.gitignore`; nothing is written to `.gitignore` at all. The choice is recorded in `.pdlc`
   under `localOnly`.
4. **There is no migration command.** Switching modes later surfaces as honest drift — the
   same consent + `--force` path a drifted grounding block already takes — never applied
   silently.

## Plant

1. Preview first: run
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/plant.mjs --root <root> [--name <name>] [--peer backlog] [--peer spec-kit] [--peer jira] [--hook root-guard] [--local-only] --check`
   (one `--peer` per opt-in; `--hook root-guard` only if opted in above). The JSON report has
   two fields for the two files: `agentsMd` says what would happen to the grounding **block**
   in `<root>/AGENTS.md` — `created`, `appended` (an existing AGENTS.md gains the marked block
   at the end), `replaced`, `unchanged`, or `drifted`. `claudeMd` says what would happen to the
   **pointer** in `<root>/CLAUDE.md` — `created` (file absent), `pointer-added` (file present,
   gains `@AGENTS.md` as its new first line, everything else untouched), `unchanged`,
   `migrated` (a pre-074 host's CLAUDE.md-resident block is removed and a new render goes into
   AGENTS.md — only under `--force`), or `drifted` (that legacy block is present and `--force` was not given — nothing
   is written to either file for the migration).
2. **Project name.** The block's heading never blindly trusts the folder name. The planter
   resolves it (reported as `projectName`): an explicit `--name <name>` wins > the name
   `.pdlc` recorded at a previous plant > when `<root>` is a **git worktree** (`.git` is a
   `gitdir:` file), the **primary checkout's** basename > `basename(<root>)` as the last
   fallback. Pass `--name` whenever the folder name is not the project's name (scratch
   dirs, CI checkouts). **Doctrine: once planted, the name is sticky** — a re-plant from a
   differently-named checkout of the same project (a worktree, a renamed clone) reports
   `unchanged`, never spuriously `drifted`; only `--name` changes the name, and that
   change surfaces as honest drift handled per the next step.
3. **Drift.** `agentsMd: drifted` or `claudeMd: drifted` means `--force` deletes an on-disk
   block and plants a new render in `AGENTS.md`. A legacy `CLAUDE.md` block is removed, not
   moved. Text added inside a deleted block is lost. Before `--force`:
   1. Run the same command with `--diff` in place of `--check`. It writes nothing.
   2. Treat every removed line as possible user text.
   3. Use git history to tell user edits from old template text. Never put text from a file
      into a shell command. Run
      `git log --format='%h %s' -G'pdlc:grounding BEGIN' -- AGENTS.md CLAUDE.md` to find the
      commit that planted the block, which is the newest one listed. Compare that commit's block
      with the block on disk. If you cannot tell, assume user text. If git does not track the file, there is no history. Say
      so, and show the operator all removed lines.
   4. Show the operator what would be deleted.
   5. Offer to move user text, word for word, to `AGENTS.md`, which every harness reads. Write
      it there first, then remove it from the old block. Put it below the END marker. If
      `AGENTS.md` holds no block or does not exist, write it to `AGENTS.md` anyway. The plant
      adds the block below it.
   6. After a move, run `--diff` again. The moved lines must no longer show as removed.
      `--check` stays `drifted` until `--force`.
   7. Get explicit consent. Then re-run with `--force`.

   This skill moves project text only out of a block, and only when the operator accepts the
   offer. Text outside the markers stays where it is. Text below the `CLAUDE.md` pointer is the
   host's to move into `AGENTS.md`.

   **Local-only mode:** excludes have no effect on a tracked file. If the preview would change a
   file that `git ls-files` prints, ask before planting. After a no, do not plant.
4. Run the plant for real (same command without `--check`, plus `--force` only after the
   consent above). This writes the AGENTS.md block, ensures CLAUDE.md's pointer (or completes
   the migration), writes the `.pdlc` sentinel (version + resolved name + peer choices), and,
   in tracked mode, adds `.handoff/` to `.gitignore`. All of it is idempotent.
5. Plant the model-tier config and generate the implementer agent definitions — see
   **Model tiers** below. This is a second planting step with its own files and its own
   drift/consent semantics; `plant.mjs` does not do it.

## Model tiers — plant the config, generate the definitions

The planted block carries a `## Model tiers` section: the posture (thinking is Opus/Fable-tier,
execution is Sonnet/Haiku-tier), a pointer to the config, and the rule that a tier's live pin
is the `model:` in `.claude/agents/<tier>-implementer.md`'s frontmatter, not the dispatch-call
parameter. The **ladder itself** lives in `.claude/model-tiers.json`, and bootstrap plants both
halves:

1. **Plant the config** — copy `${CLAUDE_PLUGIN_ROOT}/templates/model-tiers.json` to
   `<root>/.claude/model-tiers.json` **only when absent**. It is the operator's file: if one
   already exists, leave it exactly as it is. Re-running bootstrap must never revert a tier
   the host added or a model ID the host bumped.
2. **Generate the agent definitions** —
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/tiers.mjs --root <root> [--check]`. Preview with
   `--check` first (same convention as `plant.mjs`); it reports per tier `created`,
   `unchanged`, `replaced`, or `drifted`. A `drifted` definition is one this generator did not
   write, or one edited by hand — diff it, get consent, then re-run with `--force`, exactly as
   you would for a drifted AGENTS.md block. Never silently discard the operator's text.

Model IDs date fast, and the config is where they live, so keep them honest:

1. **Resolve, never author from memory.** The standing source for current IDs is the
   **`claude-api` skill** — consult it at plant time and reconcile the template's defaults
   against what it reports **before** writing the config. Never type a model ID from memory
   into `model-tiers.json`; a hallucinated ID becomes a pin that fails at dispatch.
2. **Resolve the host's ID FORM too, not just the ID.** The `claude-api` skill gives you the
   bare API ID (`claude-sonnet-5`). That is what a plain install wants — but a host behind a
   routing proxy may require an augmented form (e.g. `cc/claude-sonnet-5[1m]`) and **reject
   both the bare ID and the alias** in agent-def frontmatter. Check the host before writing
   the config: `ANTHROPIC_DEFAULT_*_MODEL` in `~/.claude/settings.json` (and any
   `ANTHROPIC_BASE_URL` pointing at a local proxy) shows the form this host actually speaks.
   Write **that** form into `model-tiers.json`. Field case 2026-08-10: a 9router host rejected
   `claude-sonnet-5` and `sonnet` alike, and accepted `cc/claude-sonnet-5[1m]`.
3. **Availability check = a real dispatch, not a table.** A tier's ID is "available" only if
   this harness accepts it as `model:` in an agent definition **and a dispatch to that agent
   actually returns**. Prove it once per host with a throwaway dispatch that asks the agent to
   state its model, and compare what it reports against the config. An ID the harness rejects
   is not available, whatever any table says — and a definition that dispatches successfully
   on the *wrong* model is worse than one that fails loudly.
4. **Regenerating does not take effect until the session restarts.** The agent registry is
   read at session start: a newly generated tier is "not found" until then, and an edited one
   keeps dispatching its **old** pin. Tell the user to restart before relying on a change.
5. **Fallback when the primary is unavailable.** If the subscription does not surface a tier's
   primary ID, use that tier's `fallback` from the config and **record which model actually
   served** — the 2026-07-31 operator ruling the sweep skill already carries. The per-tier
   fallback slot exists for exactly this.
6. **The tier map is open.** Do not treat the template's three tiers as the allowed set. A host
   that wants a `fable` tier, or a family that did not exist when this plugin shipped, adds a
   key — the generator has no closed list to update.
7. **The `advisor` key is opt-in.** Never plant it by default: `templates/model-tiers.json`
   stays without it. A host opts in with a top-level `"advisor": { "model": "<id>" }` (optional
   `consultAt` lists checkpoint IDs). It is never a tier. `tiers.mjs --check` warns, with the
   exit code unchanged, when the key is set and no host `advisorModel` is found.

**Refresh path — two doors, don't confuse them:**

- **The planted doctrine** (the posture and the mechanism) changes by re-running
  `pdlc:bootstrap`: the block drifts, then **Plant** step 3 applies (`--diff`, rescue user text,
  consent, `--force`), the same path every other block change takes.
- **A live pin** (which model a tier resolves to, or which tiers exist at all) changes by
  editing `.claude/model-tiers.json` and re-running `tiers.mjs` — a plain tracked file
  **outside every marker**, no drift, no `--force`. Superseding a model is a one-line config
  edit plus a regenerate, not a re-plant. **Do not reach for the agent definition itself**: it
  is generated, and hand-editing it decouples the pin from the config until the next `--check`
  catches it.

## Output gate

1. Re-run with `--check`: it must exit 0 (nothing left to change) and report both
   `agentsMd: unchanged` and `claudeMd: unchanged`. Re-run `tiers.mjs --root <root> --check`
   too: it must exit 0 with every tier `unchanged` — a nonzero exit means a definition is
   missing or its pin no longer matches the config.
2. Verify on disk — never claim success without looking: `<root>/AGENTS.md` contains the
   `pdlc:grounding` markers (and each opted peer's `pdlc:peer:` block) — this is the
   **load-bearing** file, the one every harness (Claude Code included, via the pointer below)
   actually reads — the heading names the **project** (not a worktree/scratch folder);
   `<root>/CLAUDE.md`'s first line is exactly `@AGENTS.md` (Claude Code expands that import, so
   a Claude Code session loads the same grounding bytes AGENTS.md carries — never claim that
   without reading both files and confirming the line matches). `<root>/.pdlc` records the
   resolved `name`, the right peers (each declined peer under `peersOmitted`), and the right
   `localOnly`. In **tracked** mode, `.gitignore` contains `.handoff/`. In **local-only**
   mode, verify the opposite pair: `<root>/.git/info/exclude` carries the scoped set
   `excludeSet` would produce for the opted peers/hooks, and `.gitignore` was **not**
   written — read its content (or confirm it doesn't exist) rather than assume, since a
   missing `.handoff/` line there is exactly what proves this mode kept the host's tracked
   tree untouched. `<root>/.claude/model-tiers.json` exists and every tier it declares
   has a generated `<root>/.claude/agents/<tier>-implementer.md` whose frontmatter `model:`
   **matches the config** — read the two and compare, don't assume the generator ran. If the
   root-guard hook was opted in, `.pdlc`'s `hooks` lists `root-guard`, both
   `.claude/hooks/root-guard-hook.mjs` and `.claude/hooks/shell-scan.mjs` exist, and
   `.claude/settings.json` carries the two `PreToolUse` entries.
3. **If `backlog` was opted in:** re-run `backlog-floor.mjs --root <root>`. `binary.state` must be
   `ok`. `board.data` must be `2.x`. Neither `AGENTS.md` nor `CLAUDE.md` may carry a
   `<!-- BACKLOG.MD GUIDELINES START -->` block that this run added.
4. **If `jira` was opted in:** `<root>/.board.json` exists and `validateBoardConfig` (in
   `lib/board-mirror.mjs`) returns no problems for it — read the file and run the
   validator, don't assume the write above succeeded. If the resolved provider is a
   `requiresSync` provider (jira is; see `providers` in `lib/board-mirror.mjs`), state a
   reminder to the operator that `board:sync` must run at least once before the bridge gate
   has any evidence at all — an unsynced `.board/links.json` is not a passing gate, it is an
   absent one.
5. Report exactly what was **created**, **refreshed**, **skipped** (e.g. `backlog init`
   skipped because the board already existed; migration run or not needed; backlog
   MCP absent, removed, left in place, or not checked), and **left untouched** (everything
   outside the markers; all user content). In local-only mode, also report each tracked file
   that this run changed.
6. Bootstrap leaves the planted files uncommitted. In tracked mode, tell the operator to commit
   them. If project rules forbid commits in this checkout, tell the operator to commit from one
   that allows it. In local-only mode, git excludes the new files. A tracked file that the run
   changed still shows as modified.

## Handing off

The project is now grounded; its `AGENTS.md` governs from the next session (`CLAUDE.md`
points at it, so a Claude Code session loads the identical bytes). Tell the user
what the loop makes possible next — without doing any of it here:

- **Ground the codebase:** `/grounding-wiki:wiki-build` → `docs/wiki/` (do this first on an
  existing codebase; everything downstream reads it).
- **Spec-driven work** (if Spec Kit opted in): author a spec with `specify`, then put it on
  the board with `spec-bridge:link` (if Backlog.md opted in) and `spec-bridge:sync` as you work.
- **Teach it:** `/codebase-to-course:codebase-to-course` once a wiki exists.
- Re-run `pdlc:bootstrap` any time — after plugin upgrades, or to change peer opt-ins.
