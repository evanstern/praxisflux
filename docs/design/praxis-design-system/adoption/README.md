# Adoption screenshots (spec 081, R7)

Chromium through Playwright, 1280x720 viewport, `colorScheme` set to light or dark. Each page was
loaded from a `file://` URL.

## Fixtures

- **educate:** `educate/templates/.template/deck.html`. Only the stamp line was filled in
  (`educate 2.0.0`). Each PNG is a contact sheet of the six slides, captured one at a time.
- **research:** a briefing on the shell of `lib/html/base.html`. Its verdict and figures come from
  `vault/Grounded-Wiki-Scaling/Analysis-Token-Economy-for-the-Grounding-Wiki.md`.

## Measurements

| Page | Scheme | Requests | Console errors | Elements with font-size under 12px |
|---|---|---|---|---|
| educate | light | 1 | 0 | none |
| educate | dark | 1 | 0 | none |
| research | light | 1 | 0 | none |
| research | dark | 1 | 0 | none |

## Known defect, present before this task

The deck's nav buttons cover the slide footer's right-hand text (the page number, and the key hint
on slide 1). The deck from `origin/main` does the same at this viewport.

## Explainer (spec 082)

Chromium through Playwright, 1280x720 viewport, `colorScheme` set to light or dark, full-page capture.

**Fixture:** a single-shape explainer built with `explainer.mjs build`, brand `neutral`. It has four
pages: callouts, stats, table, matrix, sequence and ladder diagrams, code, annotated JSON, terms and
sources. `explainer-light.png` and `explainer-dark.png` show the Overview page.

| Page | Scheme | Requests | Console errors | Smallest visible text |
|---|---|---|---|---|
| explainer (4 pages) | light | 1 | 0 | 14.4px |
| explainer (4 pages) | dark | 1 | 0 | 14.4px |

### Known defects, present before this task

- A diagram node badge can cover the end of a long sequence-diagram label.
- The first line of a code block sits a few pixels right of the other lines.
- `x-example` rejects a bare `<` followed by a space. Write `&lt;`.

## architecture-explorer (spec 083)

A site built to the updated `references/site-spec.md` and `references/themes.md`. The `data.js`
and `img/` files come from an earlier run on this repo. The site was loaded from a `file://` URL
at a 1280x800 viewport. Each PNG shows the Intermediate level at tour step 2.

| Page | Scheme | External requests | Console errors |
|---|---|---|---|
| explorer | light | 0 | 0 |
| explorer | dark | 0 | 0 |

The site gate passes. `scripts/shoot.mjs` reports 0 visual errors, 0 console errors and
0 theme errors at 1440x900 and 1920x1080.

### Known limits

- The images predate this task and keep their blue and yellow palette.
- On a narrow stage, diagram text renders under 12px. The minimum diagram widths cause this.
- A zone with nine children renders its Overview labels under 12px at 1280 wide.

## Course (spec 084)

- **Fixture:** a course built from `codebase-to-course/skills/codebase-to-course/references/`. The
  modules are copies of `docs/course/modules/`. The build ran in a scratch folder.
- **Contact sheet:** `course-light.png` and `course-dark.png` each show six 1280x720 views at half
  size: hero, group chat, code translation, answered quiz, flow animation and end of page.

| Page | Scheme | Requests | Console errors | Elements with font-size under 12px |
|---|---|---|---|---|
| course | light | 3 (`index.html`, `styles.css`, `main.js`) | 0 | none |
| course | dark | 3 (`index.html`, `styles.css`, `main.js`) | 0 | none |

The course gate passed.

Known defects in the fixture modules, which this task does not edit:

- Some code blocks carry literal colours from the old theme. `#6C7086` reaches 3.74:1 on the code ground.
- Some text carries an inline actor colour or accent colour. It reaches 3.3:1 to 4.4:1.

The large module number is a decorative watermark at 15% opacity. It does not reach 4.5:1.

