---
name: board-provider-seam
description: The board provider seam (specs 052-056) — how spec-bridge's gate reads a board it cannot recompute. A providers registry keyed on requiresSync, the .board/links.json mirror as the single read surface, two status maps with deliberately different shapes, and the MCP-free boundary that puts Jira's projection in a skill rather than lib/.
kind: component
sources:
  - lib/board-mirror.mjs@650333d66234aeeb34385fda777a3bc98978871e
  - spec-bridge/gates/bridge.mjs@6b7d57b9e86811f520a411724ecaacc38d9765ad
  - spec-bridge/skills/board-sync/SKILL.md@fc77c826f4605830af54c0cd9761770a3a775f29
  - docs/board-verbs.md@5982b45a01569352ec29070e6f3a1790ffffeacc
  - docs/design/board-provider-seam.md@352b1488e4e95b791f99f44fc595b53f649f3b0f
---

# The board provider seam

Split from [[spec-bridge-plugin]] (spec 056) — the bridge gate's premise is that a task's
status can be compared against the artifacts that prove it, and that comparison needs the
board's state. When the board is Backlog.md, the state is files in the repo. When it is Jira,
it is behind an API. This note is how one gate serves both.

## The mirror is the only read surface

`.board/links.json` — the **mirror** (spec 052) — is what the gate reads. Never the
provider. Each link carries `id`, `status`, `specDir`, `acs`, optional `labels` and
`dispatches`, and for MCP-backed providers `observedAt`/`observedSha`. `writeMirror` is
byte-deterministic (explicit key order, sorted links, trailing newline) so `--check` can
byte-compare.

Optional fields are **additive by contract**: `validateMirror` checks one only when the
key is present, so a mirror written before the field existed stays valid rather than
needing a migration. `dispatches` (spec 066) is the second to use that shape after
`labels` — an array of the raw `Dispatch:` payloads `parseDispatchRecords` collects from a
card, transported here and *judged* in the gate. Which is the seam's usual split: this
module moves payloads, the gate decides what makes one valid.

The gate therefore has exactly one shape to understand, and adding a provider never touches
the gate.

## `providers`, keyed on `requiresSync`

```js
export const providers = {
  backlog: { requiresSync: false, project: projectBacklog },
  jira:    { requiresSync: true,  project: null },
};
```

The **type of `project`** carries the distinction, so no `if (provider === "…")` branch
belongs anywhere:

- `requiresSync: false` — the projection is deterministic. `project(root)` recomputes it
  from `backlog/tasks/*.md` and `--check` byte-compares against disk, so drift is
  *detectable*. A stale mirror is deliberately **not** blocking here: the live projection is
  preferred over the stale receipt, so the gate recomputes instead of complaining.
- `requiresSync: true` — no node-only recompute exists, so `project` is `null` and the
  mirror **is** the evidence. A stale one **blocks**. Same staleness fact, opposite
  consequence — that asymmetry is the design, not an inconsistency.

Registering `jira` is what activates every staleness and missing-mirror path specs 052-053
had already built. That is the whole diff a new provider needs on the `lib/` side.

## Backlog.md 2.x (1.5.0)

2.x nests a `labels:` key under `field_updated_at:`. `parseFrontmatterLabels` slices from
the top-level match, so the real labels (including `paused`) still reach the mirror.

The Backlog renderer emits AC edits, then the status move, then the note. A Done move is
**held** while a human-authored criterion is unchecked (`planBridge`'s `held`). The hold is
deliberately not provider-neutral: Jira mirror criteria carry no `Spec phase:` prefix, so
every Jira card would be held. `planIntents` and `renderJira` output is unaffected.

`docs/board-verbs.md`'s Backlog column changed with it: `board:list` filters the final status
and passes `--max-count` (2.x stops at 50 rows); `board:claim` reads the holder first, sends
a status-only edit when this lane already holds the card, stops on any other holder, and
never passes `--take-over`; `board:final` holds while a human criterion is open.

Since 2.0.0 (TASK-0157) Backlog.md 2.0.5 is the minimum version. `docs/board-verbs.md` makes a
2.0.5+ binary with migrated board data the common precondition, names
`backlog agent-instructions` as the CLI's guide, and gives `board:init` as
`backlog init "<name>" --defaults --no-agent-instructions`. `pdlc:bootstrap` checks the binary
and data ([[pdlc-plugin]]).

## The MCP-free boundary

`lib/` and `gates/` make **no network or MCP calls** (design invariant 4). A Jira
projection needs tool calls, so it lives in the **`spec-bridge:board-sync` skill** — a model
does what `node` cannot. The skill belongs to spec-bridge rather than pdlc by the rule *the
plugin that reads an artifact as evidence owns the skill that writes it*.

This keeps the gate testable offline and CI-runnable with no credentials.

## Two status maps, different shapes on purpose

A real workflow had **fifteen** statuses against the bridge's three (`RANK`: to do / in
progress / done). One field cannot honestly carry both directions:

```
bridge status ──statusMap──▶ site status      WRITE: injective, one canonical target
site status ──statusReadMap──▶ bridge status  READ:  many-to-one BY DESIGN
```

`validateBoardConfig` **rejects a non-injective `statusMap`**, naming the colliding pair —
a silent first-wins would make verdicts depend on key order. `statusReadMap` is deliberately
**exempt** from that check, because collapsing many statuses onto three is its job. Both fall
through unchanged on a miss, so a host with neither field behaves exactly as before either
existed. This composes with `.spec-bridge.json`'s `statusVocabulary`:
`derivation stage ──statusVocabulary──▶ bridge status ──statusMap──▶ site status`.

## The write direction describes; it never dispatches

`renderJira(id, intents, config)` returns ordered `{ tool, args, why }` descriptions and
makes no calls — that is what keeps the gate pure. Because it is pure it cannot resolve a
surviving AC's text against the live issue, so its `editJiraIssue` entry carries the **raw
diff**. Resolving it is the skill's job:
`getJiraIssue → parseSpecPhasesBlock → apply → renderSpecPhasesBlock → write`.

Executing in the **returned order** is load-bearing: later calls assume earlier ones landed.

## The trust boundary

> The mirror is a receipt of what the board said at `observedSha`. A status claim is only as
> good as the last sync. The gate can prove the mirror is stale; it cannot prove a hand-edited
> mirror entry is a lie.

The same honesty [[grounding-wiki-plugin]]'s source pins carry. What the seam
*does* buy is the case it was built for, verified live: a card moved to Done in the Jira UI
over unchecked `tasks.md` boxes produces a **blocking** finding — while
`board-mirror --check` exits 0, because the mirror is valid and fresh. The dishonesty is a
status outrunning its evidence, not a broken artifact, so only the bridge gate sees it.

## Connections

- [[spec-bridge-plugin]] — the gate and skills this seam serves; the parent of this note.
- [[gates-convention]] — the fail-closed convention the staleness rules follow.
- [[pdlc-grounding-block]] — the planted `pdlc:peer:jira` block stating the same boundary
  to an operator.
