# Spec 086: explorer images made for an earlier theme

Task: TASK-0174. Sweep: `docs/design/design-followups-runbook.md`.

## Problem

Since 2.3.0 the Neutral theme of the architecture explorer is the suite palette: a neutral
grey ground. A site built before 2.3.0 holds Overview images drawn for the old blue and
yellow theme. A partial run ("redo the site", "add a component") keeps those images. They
clash with the grey ground. No reference file tells the skill to notice or to ask.

## Requirements

- **R1 — record the theme.** `references/images.md` tells the images agent to write one line
  in `images/brief.md`: `Theme ground: <hex of --bg, light mode>`. The agent writes it only
  on a run that makes every image in `images/list.json`. A run that makes some images leaves
  the line as it is.
- **R2 — detect.** `references/images.md` defines an old-theme image set: `site/img/` holds
  images, and `images/brief.md` has no `Theme ground:` line or names a hex that differs from
  the current theme's `--bg`.
- **R3 — ask, never decide.** `SKILL.md` ("Updating an explorer later") tells the
  orchestrator what to do with an old-theme image set. Tell the user that the images do not
  match the theme. Offer two choices: make the images again, or keep them. Make no image
  until the user chooses. Use the image provider recorded in `work/intake.md`.
  When the user keeps the images, write `Old-theme images: kept` in `work/intake.md` and do
  not ask again on later runs. A later run still makes any missing image, in the current theme.
- **R4 — brief.** `references/images.md` tells the agent to ask for a ground that matches
  the theme's `--bg` value, and for no blue or yellow cast unless the custom theme asks for it.
  The rule against client names and secrets in prompts stays.
- **R5 — verification.** `references/verification.md` tells the verifier to report an
  old-theme image set as a minor finding owned by the images agent.
- **R6 — release.** The skill's `version:` rises 0.2.0 → 0.2.1. The marketplace version
  rises by one patch. All repo gates pass. Stale wiki notes are re-verified and re-pinned.

## Acceptance criteria (card)

1. images.md states when existing images count as old-theme and what the skill offers — R2, R3.
2. The image brief asks for a neutral ground that matches the suite tokens — R1, R4.
3. All repo gates pass and the marketplace version rises — R6.

## Out of scope

Rebuilding the praxisflux explorer site outside the repo. Diagram text size (TASK-0173).
