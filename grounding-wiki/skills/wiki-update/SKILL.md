---
name: wiki-update
version: 0.4.2
description: Refresh a code-grounded corpus (docs/wiki) in place after code changes — plan the reconciliation (computed re-pins vs review work), re-verify what needs judgment against the actual diff, and re-pin. Use when the user asks to update/refresh/sync the wiki, when the freshness gate fails, or before merging changes that touch files listed in any note's sources.
---

# wiki-update — refresh a grounding wiki against the current code

The in-place update loop for a corpus built by `wiki-build` (format:
`docs/corpus-spec.md`). A note pins each source's content hash (`path@<blob sha>` in
`sources:`); the legacy form (`verified_against: <commit>` plus bare paths) is deprecated
but still read. This skill closes the gap between those pins and the current content.

## Precondition gate — the plan command is the backbone

**First, check for legacy pins.** Run
`node ${CLAUDE_PLUGIN_ROOT}/scripts/migrate-pins.mjs --check <repo-root> docs/wiki`. Exit 1
means legacy `verified_against:` notes remain. Tell the operator and offer to migrate
(`node ${CLAUDE_PLUGIN_ROOT}/scripts/migrate-pins.mjs <repo-root> docs/wiki`) before anything
else below.

Run `node ${CLAUDE_PLUGIN_ROOT}/gates/cli.mjs plan <repo-root> docs/wiki`.

- Prints **nothing** → the corpus is fresh; report that and stop (unless the user asked
  for a content review anyway).
- `# problem:` lines (missing/unknown pins, not a corpus) → fix those first — a broken pin
  is a gate failure, not a planning input. "not a corpus" → STOP and offer `wiki-build`.
- Otherwise the output IS the work split, computed rather than reasoned:
  - **`# RE-PIN-ONLY <note>`** followed by a runnable `node …/scripts/repin.mjs …` line —
    the diff since the pin is provably safe (version stamps only, and the note quotes no
    version literals). The bookkeeping is done for you.
  - **`# NEEDS-REVIEW <note>`** with the pin, commit count, reason, and a per-file `+/-`
    summary — these are the notes that need actual judgment.

## Work

1. **Execute the RE-PIN-ONLY lines verbatim, in order.** Each `repin.mjs` command updates
   one note's pin and refuses malformed input; don't re-derive or "improve" them.
2. **If `.claude/structured-offload.json` exists, triage the REVIEW pile through the seam
   first:** run `node ${CLAUDE_PLUGIN_ROOT}/scripts/triage-offload.mjs <repo-root> docs/wiki`.
   For each entry it returns with `offloaded: true`, treat its `route` as a plan-sanctioned
   re-pin: `computed-re-pin` runs `repin.mjs` for that note same as a RE-PIN-ONLY line;
   `needs-review` (and every `offloaded: false` fallback) drops into step 3's loop below
   unchanged. No config, or the seam unreachable/misconfigured: every note falls back and
   this step is a no-op — proceed straight to the loop.
3. **For each remaining NEEDS-REVIEW note:**
   1. Read the note.
      For each changed source, run `git diff <pinned blob sha> -- <path>` from the repo root.
      Take the sha and the path from the note's `path@<blob sha>` entry.
      The command compares the pinned blob with the current file, committed or not.
      READ every diff.
      If git cannot diff a source (directory pin, missing blob), read the whole source.
   2. Update the body so every claim matches current source: symbols, defaults, env vars,
      behavior, verbatim snippets, quoted version numbers. Keep the neutral tone; paths +
      symbols, never line numbers. Update `sources:` if code moved or split.
   3. Re-pin: `node ${CLAUDE_PLUGIN_ROOT}/scripts/repin.mjs <note-path>` — the one-argument
      form rewrites every source to its current content sha (blob pin). A note still on
      `verified_against:` after the precondition migration is malformed; migrate it first.

Structural drift:
- **New subsystem** no note covers → write a new note (`templates/note.md`), link it with
  `[[name]]` from related notes, add its INDEX.md line.
- **Deleted subsystem** → remove its note + INDEX line; mention the removal in notes that
  linked to it.

4. **Regenerate the capsule rollup.** Capsules are drift surfaces: an edit that changes what
   a note covers must update its `description:` in the same pass (≤500 chars, written for
   routing), and `CAPSULES.md` is derived from those descriptions. If the corpus has a
   `CAPSULES.md`, finish every update pass with
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/capsules.mjs <repo-root> docs/wiki` — never hand-edit
   it. If it has none, the corpus predates corpus-spec v2: offer to adopt (generate it once),
   noting that adoption flips the gate's budget checks from warnings to failures. Keep note
   bodies ≤8,000 chars while editing — split summary-style at the cap, or mark an
   unsplittable note `size_budget_exempt: <reason>`.

Hard rule: **never bump a pin without reading the diff — except through plan's RE-PIN-ONLY
lines, whose whole point is that the planner proved the diff couldn't invalidate prose.**
The pin is a claim that the note was verified against that content; a dishonest pin is worse
than a stale note. The planner is deliberately conservative (anything not provably safe is
NEEDS-REVIEW), and the code — not the old note text — is ground truth: verify claims you
keep, not just the ones the diff obviously touched. An offloaded `computed-re-pin` route is
the third sanctioned no-read path — ONLY when the seam validated the response and the
deciding path checked out; a fallback note is never re-pinned without the read.

## Output gate

1. Re-run `plan` — must print nothing for the notes you touched (idempotent; leftovers mean
   a step failed).
2. Re-run the freshness gate (`cli.mjs freshness <repo-root> docs/wiki`) — must exit 0.
   Spot-check that every `[[link]]` you added resolves (the gate warns on broken links).

## Handing off

Suggest committing the wiki refresh together with (or immediately after) the code change
that staled it: `wiki: re-verify <notes> against <short-hash>`. For unattended enforcement,
the same gate command works as a Claude Code Stop/pre-commit hook or a GitHub Actions
pre-merge check — offer to wire it, don't assume.
