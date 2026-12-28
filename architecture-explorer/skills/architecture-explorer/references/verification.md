# Verification

The verifier agent checks the built site and writes findings. It **does not fix anything**. The orchestrator routes each finding to the agent that owns it:
- diagram → that level's diagram agent;
- page behavior or style → builder;
- text → the zone's writer;
- link → docs agent;
- image → image agent.

Write every report to `<OUT>/work/checks/`.

## 1. Static checks (no browser)

```bash
node ${CLAUDE_PLUGIN_ROOT}/scripts/assemble.mjs <OUT>                     # rebuilds data.js; fails on broken references
node ${CLAUDE_PLUGIN_ROOT}/scripts/check_layout.mjs <OUT>/work/diagrams/i.json
node ${CLAUDE_PLUGIN_ROOT}/scripts/check_layout.mjs <OUT>/work/diagrams/t.json
node ${CLAUDE_PLUGIN_ROOT}/scripts/check_layout.mjs <OUT>/work/diagrams/s.json
node ${CLAUDE_PLUGIN_ROOT}/scripts/check_links.mjs <OUT>/work/docs.json
node --check <OUT>/site/app.js
node ${CLAUDE_PLUGIN_ROOT}/gates/cli.mjs <OUT>                                # fails when a site file loads an external resource
```

The gate reads `<OUT>/site/` and writes nothing. Report each problem it prints as a `blocker` for the builder.

Coverage checks:
- every component in `model.json` appears in at least one diagram;
- every node has non-empty `lv.b`, `lv.i` and `lv.t`;
- every `flows[0]` step number appears on exactly one Technical edge;
- every tour step lights at least one edge at `i` and at `t`;
- every component of `flows[0]` is the `focus` or on a lit edge in some step.

`assemble.mjs` prints these as warnings.

Image check:
- Check for an old-theme image set (`images.md`).
- Report an old-theme image set as a `minor` finding.
- Name the image agent as its owner.

## 2. Browser checks

`shoot.mjs` looks for Playwright in this order:
1. the path in `PLAYWRIGHT_MODULE`;
2. the current project;
3. a global install (`npm root -g`).

If it finds none, it exits with `NO_PLAYWRIGHT`. The user then chooses: install Playwright, or set `PLAYWRIGHT_MODULE` to its path.
Ask the user before you install anything.
To install, run `npm install -g playwright`, then `npx playwright install chromium` (a download of about 150 MB).
If the user declines, skip this section and say so in the final report.

Run:
```bash
node ${CLAUDE_PLUGIN_ROOT}/scripts/shoot.mjs <OUT>/site <OUT>/work/checks
```

It opens `file://…/site/index.html` and:
- **loads each level** at 1440×900 and 1920×1080 and screenshots the map in light (`map-<level>-<w>.png`) and in dark (`map-<level>-<w>-dark.png`);
- **checks the theme:** the page follows the OS theme, and `#themebtn` flips `data-theme` on `<html>` twice;
- **measures overlaps in the rendered SVG** with `getBBox()`: box against box, label against box, label against label, label against group title, box against group title. It writes `visual-<level>.json` with the element ids and the overlap area;
- **checks text fit**: each box's text lines stay inside its rect;
- clicks the first box at each diagram level and checks that the drawer opens with a title; Esc closes it;
- runs the tour on Overview and Technical, screenshots each step (`tour-<level>-<k>.png`) and checks that the lit edge count is above 0;
- on System, checks the export buttons, stubs `window.claude.use('downloads')`, clicks both downloads and saves the files to `checks/`;
- types into the glossary search and checks that the results filter;
- checks that the page has no horizontal scroll (`documentElement.scrollWidth <= innerWidth`);
- runs the text size measure (see "Text size");
- collects every console error and page error into `console.json`.

Then **look at the light and the dark screenshots yourself**: a script misses ugly routes, cramped groups, confusing arrows and unreadable labels. Note each one with the level, the element ids and the fix you suggest.

### Text size

`shoot.mjs` measures every text element in `#map`, on every level, at 1280px and 375px wide.
It also measures each zone floor and the first tour step.
It computes rendered size as font size × `#map` width ÷ viewBox width.

- Read the `text under 12px` count for each level and width.
- Report any text under 12px as a `major` finding for the builder.
- Copy the level, width and texts from `text-floor.json` into the finding.
- Report each other `TEXT FLOOR FAIL` line as a `major` finding for the builder.
- Those lines cover page scroll, stage keyboard access and views the measure could not reach.

To run this measure alone, add `--text-only` to the `shoot.mjs` command.

### Theme review

Check these items in both themes:
- every text is readable;
- every image reads on the stage;
- a lit box shows the accent stroke and the "Step" tab;
- a selected box shows the ink stroke and four corner handles, with no color change;
- a "Later" item shows the word "Later";
- the stamp line is at the page foot and states the plugin version.

Run this search. Report each match as a `major` for the builder.

```bash
grep -nE '(fill|stroke|stop-color)="var\(' <OUT>/site/index.html <OUT>/site/app.js
```

## 3. draw.io check

Follow the "Verify" steps in `drawio-export.md`.

Step 2 there is the diagrams.net viewer check. It is an optional network step, because it loads a script from `viewer.diagrams.net`.
Skip step 2 when there is no network or the user declines. Say so in the report.

## 4. Content review

Read through the panel texts per level and the tour. Check against `writing-guide.md`:
- no metaphors at Overview;
- Intermediate is clearly different from Technical;
- the levels agree with each other and with the diagrams;
- acronyms are explained;
- no invented facts: spot-check 5 technical claims against the sources.

## Report

Write `checks/report.md`, findings ranked by impact. Each finding:
- the problem;
- where (level, element id or file);
- the owner agent;
- a concrete fix;
- severity: `blocker`, `major` or `minor`.

End with: "Blockers: N, Major: N, Minor: N".

The orchestrator runs at most 3 fix-and-verify rounds. After that it reports the remaining items to the user instead of looping.
