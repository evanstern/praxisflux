# Spec 079: explorer boundary kinds

Task: TASK-0163. Status: signed off through the sweep runbook
(`docs/design/explorer-followups-runbook.md`, operator, 2026-12-24).

## Problem

`references/architect-guide.md` describes boundaries only as "cloud accounts, VPCs,
tenants". On the first real run (subject: this repository, 2026-12-24) the architect found
no fit and wrote an empty `boundaries` array. The System diagram then had no outer groups,
and the operator had to ask for them at the model checkpoint.

`references/data-contract.md` shows `boundaries[].contains` with two ids and does not say
whether they are zone ids or component ids. The architect chose component ids; the example
reads as zone ids. No script parses the field; diagram agents read it.

## Requirements

- **R1 (card AC 1).** The architect guide's Boundaries step names non-cloud boundary kinds
  next to the cloud ones. It gives "repository, host project, external services" as the
  example for a repository-and-tooling subject.
- **R2 (card AC 2).** The guide tells the architect what to do when the sources define no
  boundary. The architect proposes a boundary set from where each component lives or runs.
  The architect records the proposal as a judgment call in `model-summary.md`, so the
  operator confirms it at Checkpoint A. The architect leaves `boundaries` empty only when
  no grouping would help a reader, and says so in the summary.
- **R3 (card AC 3).** The data contract states what `boundaries[].contains` holds: zone ids,
  component ids, or both in one array. A zone id means every component of that zone. Each
  component belongs to at most one boundary. The example shows both forms.
- **R4.** Wording that calls every boundary an "account boundary" gains a neutral reading:
  `kind: "acct"` draws any decided boundary (an account, a repository, a host project).
  The `kind` values do not change. Files: `data-contract.md`, `diagram-layout.md`.
- **R5 (card AC 4).** The marketplace version rises 1.6.1 → 1.6.2. The skill version rises
  0.1.0 → 0.1.1. All repo gates pass.

## Out of scope

- No new `kind` value. No change to `assemble.mjs`, `check_layout.mjs` or the site spec.
- No validation of `contains` by a script.

## Acceptance

Each requirement is checkable by reading the two reference files. `node --test` passes,
including the plugin's de-brand test.
