# Board verbs — the vocabulary every skill resolves against

**Status:** canonical reference, spec 055 R1 · design of record: `docs/design/board-provider-seam.md`

Six skills (`spec-bridge:link`, `spec-bridge:sync`, `pdlc:sweep`, `pdlc:refactor-triage`,
`pdlc:bootstrap`, `reorient:reorient`) write board actions into their prose. Until now those
sentences named a `backlog` CLI command literally — a command that doesn't exist on a Jira
host. This table is the one canonical home for what each action *means*: a skill says
"claim the card" or links a verb here; this document says what "claim the card" resolves to
on the host's configured provider (`.board.json`'s `provider`, spec 054).

**Invariant (spec 055 R3): no behavior change for a `backlog` host.** Every `backlog` column
below is the exact command a Backlog.md host runs today — reading this table and following it
produces byte-identical behavior to reading the skill's old prose directly. (TASK-0157 later
raised the floor to Backlog.md 2.0.5, so the `backlog` column describes 2.x behavior.)

The verb set below was derived from the real call sites in the six skills, not invented —
see `specs/055-board-verb-table/findings/phase-1-call-sites.md` for the full enumeration,
including which literal `backlog ` grep hits turned out to be incidental prose rather than
real instructions, and which real call sites the naive grep missed.

## The table

| Verb | Intent | Preconditions | Evidence artifact | `backlog` | `jira` |
|---|---|---|---|---|---|
| `board:list` | Enumerate or search open work | Board configured (`.board.json`, or the `backlog` default); a query string for the search form | The printed listing itself (read-only; the caller inspects it in the same turn) | `backlog task list --exclude-status Done --plain --max-count 1000` (enumerate open work; name the board's final status) / `backlog search "<query>" --plain --max-count 1000` (search by title). Backlog.md stops at 50 rows without `--max-count` | JQL scoped to `projectKey` + open `statusMap` values; add `text ~ "<query>"` for the search form |
| `board:view` | Read one item fully | The id/key exists on the board | The returned item body | `backlog task view <id> --plain` | `getJiraIssue` |
| `board:create` | Spike a new item | `board:list`/search already ruled out an existing duplicate | The new item's id, printed/returned by the create call | `backlog task create "<title>" -d "<description>"` | **Exactly ONE `createJiraIssue` call, ZERO discovery calls** — `cloudId`/`projectKey`/`issueTypeName` all come from `.board.json` (a missing one is a config error naming the field, not a discovery conversation), and `additional_fields.assignee.id` from `defaultAssignee` (`"self"` resolves via `atlassianUserInfo` **once per session**; an explicit account id skips even that). A spiked card has no `Spec:` marker, so it is **not** mirror content and must **not** trigger a sync — slow spiking is what this row exists to prevent. A display name is **not** an account id: resolve it via `lookupJiraAccountId` first. |
| `board:link-spec` | Plant or replant the `Spec: <dir>` marker | A spec dir exists under `specs/` | `MARKER` (`bridge.mjs:238`, `/^Spec:\s*(\S+?)\/?\s*$/m`) matches the item's description | Last line of the description at create time, or `task edit <id> -d "..."` preserving existing text and appending the marker when it's missing | Last line of the description, same rule — **outside** the `<!-- spec-phases -->` block (see R2 below) |
| `board:ac-set` | Seed or refresh phase acceptance criteria (add/remove) | `tasks.md` exists with phase headings; skip if absent; never touch a human-authored AC | The item's AC list shows one `Spec phase: <name>` entry per phase | `--ac "Spec phase: <name>"` at create or `task edit <id> --ac "Spec phase: <name>"` | Rewrite the `<!-- spec-phases BEGIN/END -->` block wholesale (R2) — **markdown-only**, see the note below the table |
| `board:ac-check` | Tick or untick one phase criterion | The criterion at that index already exists (`board:ac-set` ran first) | The item's checkbox state at that (1-based, positional) index | `task edit <id> --check-ac <n>` / `--uncheck-ac <n>` | Same wholesale block rewrite as `board:ac-set` — R2 collapses add/remove/check/uncheck into one description write, because the block has no partial-edit form |
| `board:status` | Move status (any transition except the final one to Done) | The target status is workflow-valid from the current one | The item's status field | `task edit <id> -s "<status>"` | `transitionJiraIssue`, resolved through `.board.json`'s `statusMap` |
| `board:claim` | Mark in-progress and own it — the first commit of a task | No other live branch already claims this id (merge-drift `claim` check) | The claim commit: board card `In Progress` + spec dir stub + link, landed together as the branch's first commit | Read the holder first: `task view <id> --plain`. No holder: `task edit <id> -s "In Progress" -a @claude`. Held by this lane (its branch or handoff already carries the claim): `task edit <id> -s "In Progress"`, without `-a`. Any other holder: stop and surface it. Never pass `--take-over` | `transitionJiraIssue` + set assignee |
| `board:final` | Record the final summary and move to Done — the only path that sets Done | `board:ac-check` ran first. All phase ACs checked / Done-eligible per the spec's derived state. | The item's status = Done, plus the final-summary text (backlog) or the comment (jira) | `task edit <id> --final-summary "<summary>" -s Done`. Hold the move while a human-authored criterion is open. Never pass `--force` | Comment the summary (`addOrEditJiraIssueComment`), then `transitionJiraIssue` to the Done-mapped status |
| `board:note` | Append a progress note | The item exists | The new note/comment, timestamped | `task edit <id> --append-notes "<note>"` | `addOrEditJiraIssueComment` |
| `board:label` | Add or remove a label | For anything but ad-hoc use, the label is one of `docs/task-labels.md`'s vocabulary | The label present/absent in the item's `labels` (mirrored into `.board/links.json`'s `labels: []`) | `task edit <id> --add-label <label>` (one label per invocation; frontmatter `labels:`) | `editJiraIssue`'s `labels` field |
| `board:sync-mirror` | Refresh `.board/links.json` from the provider | `.board.json` names this provider | `.board/links.json` matches the recomputed projection (backlog), or carries a fresh `observedSha` that is an ancestor of `HEAD` (jira) | `node lib/board-mirror.mjs --check --root <dir>` (deterministic recompute + drift check) | Run the `board:sync` skill (spec 056; MCP-backed, evidentiary — no node-only recompute exists) |
| `board:init` | Stand up the board for this project (one-time, per peer) | The peer was opted into during `pdlc:bootstrap`'s peer prompt | `backlog/` directory exists (backlog), or `.board.json` exists and `validateBoardConfig` reports no problems (jira) | `backlog init "<project name>" --defaults --no-agent-instructions` (only when no board exists; `pdlc:bootstrap` decides) | Discover `cloudId`/`projectKey`/`issueTypeName` (+ assignee default) via the Atlassian MCP tools, confirm with the operator, write `.board.json` (skip if it already exists) |

A row with no real evidence artifact is a wish, not a verb (`docs/principles.md` P1) — every
row above names one. **Dropped from consideration:** `board:plan` (a task's `--plan` field).
No skill among the six reads or writes it — it's an `AGENTS.md`-level standing convention for
how this repo runs its own board, not something any audited skill resolves. See the findings
doc for the full reasoning; add it back the day a skill actually needs it.

## R2 — the marked description block (Jira phase ACs)

Under Jira, `board:ac-set`/`board:ac-check` write a **marker-delimited block the bridge owns
exclusively**, inside the issue description:

```
<whatever the human wrote — never touched>

<!-- spec-phases BEGIN -->
- [x] Phase 1 — Seam
- [ ] Phase 2 — Provider
<!-- spec-phases END -->
Spec: specs/052-board-adapter-seam
```

Rules:

- Text **outside** the markers is human-authored and is **never** modified — the Jira
  analogue of the planner's existing "ACs that don't start with `Spec phase: ` are
  human-authored and never touched" rule (`bridge.mjs:400`).
- The block is **replaced wholesale** on each sync — it is derived state, so there is no
  merge problem to solve.
- The `Spec: <dir>` marker line stays **outside** the block (it is the *link*, not a phase),
  keeping its exact current syntax so `MARKER` (`bridge.mjs:238`) matches unchanged.
- **One block per issue.** Two blocks is a validation error, not a merge.
- **Markdown-only, not `html`.** Reading or writing this block as `html` is a contract
  violation, not a formatting choice: an `html` read returns the markers as escaped
  entities, converts the checkbox lines into a native ADF task-list, and swallows the END
  marker inside the final `<li>` — silently breaking the parser. Every `board:ac-set` /
  `board:ac-check` call against Jira must use the markdown content format. (Verified live
  against Jira, spec 056 phase 1 — `specs/056-jira-provider/findings/phase-1-mcp-surface.md`
  on branch `task-113-jira-provider`.)

Because the mirror carries `acs` as `[{ index, checked, text }]` (spec 052 R1), parsing this
block yields exactly that shape — indexes are **positional within the block** (1-based, not
an identity): a reordered block renumbers.

## R7 — the trust boundary

> The mirror is a receipt of what Jira said at `observedSha`. A status claim is only as
> good as the last sync. The gate can prove the mirror is stale; it cannot prove a
> hand-edited mirror entry is a lie.

This is the same honesty `docs/wiki/`'s pin doctrine carries. Stating it is a
requirement, not a caveat: an operator who believes the gate is stronger than it is will trust
a green check that means less than they think.

## Jira write-path mechanics (verified live, spec 056)

- **Resolve a status move by transition `id`, matched on `to.name`** — never by the
  transition's own `name`. Transition names are neither unique nor equal to their target
  status: two transitions on the verified workflow share one name, and one named `Closed (2)`
  targets `Closed`.
- **A target may need MORE THAN ONE hop.** The `In Progress` target was unreachable from the
  starting status; it took two transitions, and the second only appeared after the first
  landed. Re-list after each hop, or report the unreachable target — never leave the card at
  an intermediate status while reporting success.
- **Clear `resolution` after a backwards move out of a done-category status.** The forward
  move sets it via a workflow post-function and the backwards move does not clear it, leaving
  a card both in-progress and resolved. `editJiraIssue` with an explicit `null` fixes it.
- **Write a CLEAN block; never echo back the bytes you read.** Jira appends trailing
  whitespace to the END marker line, and echoing it back compounds it (2 → 4 → 6 …).
  `renderSpecPhasesBlock` emits clean markers, which re-normalizes every cycle.

## Preconditions common to every verb

A provider's tooling must be reachable before any verb resolves against it: a Backlog.md
2.0.5+ binary with migrated board data, or `.board.json` naming a configured provider.
`pdlc:bootstrap` checks the binary and the data and runs the migration. On 1.x data, almost any
`backlog` command migrates it, so do not run one first. `backlog agent-instructions` is the
CLI's own guide.
This is a one-time check per skill run, not a per-verb precondition, so it isn't repeated in
every row above.
