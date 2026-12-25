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
