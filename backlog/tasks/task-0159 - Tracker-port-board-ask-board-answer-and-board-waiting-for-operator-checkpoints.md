---
id: TASK-0159
title: >-
  Tracker port: board:ask, board:answer and board:waiting for operator
  checkpoints
status: To Do
assignee: []
created_date: '2026-12-22T19:02:00Z'
labels:
  - pdlc
  - chassis
  - feature
dependencies:
  - TASK-0141
  - TASK-0157
references:
  - docs/design/backlog-2.0-adoption.md
priority: medium
type: feature
ordinal: 185000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Operator checkpoints such as tier escalations and design selections live in chat or free-form notes, so a later session cannot list what waits on the operator. Backlog.md 2.x stores numbered questions and answers on the card. Decision promotion is out of scope because decision records already live in files.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A session can ask a question on a card, record the operator answer, and list every card waiting on an answer
- [ ] #2 An answer records who gave it; an agent never answers an operator checkpoint for the operator
- [ ] #3 Optional capability, never a port floor; an adapter without it falls back to board:note
- [ ] #4 The Jira mapping is verified against a live site, or the fallback is recorded
- [ ] #5 Gate verdicts are identical with and without the capability
<!-- AC:END -->
