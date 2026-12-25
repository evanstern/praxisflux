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

