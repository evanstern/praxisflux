---
id: TASK-0153
title: >-
  Field report: a host project's git-hook backstop was silently unarmed (hook
  file tracked without its executable bit)
status: To Do
assignee: []
created_date: '2026-12-10T07:07:00Z'
updated_date: '2026-12-10T07:14:00Z'
labels:
  - pdlc
  - gates
  - bug
dependencies: []
priority: medium
ordinal: 180000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Reported from the-stacks on 2026-12-10 at the operator's request.

What happened. the-stacks keeps a pre-push backstop at .githooks/pre-push (its rule 13: no shell push outside the D35 desktop carve-out). Git is pointed at it with core.hooksPath=.githooks. Every 'git push' in a Claude Desktop session, from the root checkout and from a worktree, printed:
  hint: The '.githooks/pre-push' hook was ignored because it's not set as executable.
The push then went through with the backstop skipped. Nothing failed and no gate reported it.

Cause. The hook is tracked in git with mode 100644. Only the project's 'pnpm env:up' script sets the executable bit, with chmod in the working tree. Any checkout that rewrites the file resets it to 644: here a pull of the commit that last edited the hook did so. A fresh clone or a new worktree starts unarmed for the same reason.

Why praxisflux should know. PDLC doctrine says enforcement is per-project gates, and that a status can never exceed the artifacts that prove it. A gate that is configured but not armed is the opposite case: the project believes the backstop exists, and it does not run. praxisflux does not plant this hook, and no plugin checks for it today (no match for pre-push, hooksPath or githooks under pdlc, spec-bridge, grounding-wiki, lib or scripts).

The fix in the host project is one line and is carded there (the-stacks TASK-0405): commit the mode with 'git update-index --chmod=+x'. This card asks what praxisflux should do so the next host does not repeat it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Triage decides whether praxisflux owns any part of this, and records the decision on this card
- [ ] #2 If owned: a precondition check reports a core.hooksPath hook that is present but not executable, in pdlc:sweep or pdlc:bootstrap
- [ ] #3 If owned: doctrine tells a host project to commit hook files with mode 100755, and not to rely on a setup script
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Correction, 2026-12-10: the cause of the reset is inferred, not observed. The file is tracked as 100644 and was 644 on disk after a pull that included the commit that last edited it; no step was watched resetting the mode. The tracked mode and the ignored-hook hint are observed facts.
<!-- SECTION:NOTES:END -->
