# praxis design — usage rules

Use these rules when you author a page in the praxis design system.

- **Source of the tokens, mark and stamp:** `lib/html/base.html`.
- **Visual reference:** `docs/design/praxis-design-system/round-2/d-hybrid.html`, with the Ground
  switch set to "Neutral grey". This file is in the praxisflux repository, not in a plugin.

If this module is missing, keep the tokens from your page shell and give every status a text label.

## Colour

- Take every colour from a token.
- Do not write a literal colour in component CSS.
- Do not put `var()` in an SVG presentation attribute.
- Colour SVG shapes with CSS classes.
- Keep the Neutral grey ground.
- Do not add a ground switch.

## Accent

- Use one accent: `--accent`.
- Use the accent for links.
- Use the accent for the lit tour step.
- Do not use the accent to show selection.

## Selection

- Draw the selected item with a 2.5px `--ink` stroke.
- Add four corner handles in `--ink`.
- Do not use colour to show selection.

## Status

- Give every status a text label.
- Do not let the hue carry the meaning alone.
- Pair each status colour with its own tint.

## Series colours

- Use series colours for graphics only: bars, lines and fills.
- Never use a series colour as a text colour.
- Label each series with text in `--ink` or `--muted`.
- Use `--accent2` for a second text colour.

## Diagrams

- Put each diagram stage on the dotted grid.
- Draw the grid dots in `--dot`.
- Draw lines 1px wide.

## Type

- Use `--serif` for headings.
- Use `--sans` for body text.
- Use `--mono` for code and receipts.
- Set no text below 12px.

## Tokens

| Token | Role | Reference token |
|---|---|---|
| `--bg` | page ground | `--px-bg` |
| `--card` | raised surface | `--px-surface` |
| `--chip` | sunk surface | `--px-sunk` |
| `--ink` | text | `--px-ink` |
| `--muted` | secondary text | `--px-ink-muted` |
| `--line` | 1px line | `--px-line` |
| `--line-strong` | emphasised line | `--px-line-strong` |
| `--dot` | dotted grid behind a diagram | `--px-dot` |
| `--accent` | links, "the tour is here" | `--px-accent` |
| `--accent-ink` | text on an accent fill | `--px-accent-ink` |
| `--callout-bg` | accent tint | `--px-accent-bg` |
| `--focus` | focus ring | `--px-focus` |
| `--good`, `--ok-bg` | good status | `--px-good`, `--px-good-bg` |
| `--warn`, `--warn-bg` | caution status | `--px-caution`, `--px-caution-bg` |
| `--bad`, `--bad-bg` | bad status | `--px-bad`, `--px-bad-bg` |
| `--later`, `--later-bg` | "later / to be decided" | `--px-later`, `--px-later-bg` |
| `--accent2` | second accent, safe as text; takes the `--good` value | `--px-good` |
| `--series-1` … `--series-5` | diagram and chart series, graphics only | `--px-series-1` … `-5` |
| `--serif` | display and headings | `--px-font-display` |
| `--sans` | body | `--px-font-ui` |
| `--mono` | code and receipts | `--px-font-mono` |

## The mark

The mark is a five-segment ring. The segments run clockwise from the top: ground, plan, build,
gate, teach.

1. Copy the `praxisflux:mark-css` region of `lib/html/base.html` into your page styles.
2. Copy the `praxisflux:mark` region into your page body.
3. Set the classes on the `svg` element.

| Classes | Result |
|---|---|
| `ring ring--mark` | the suite mark: all segments thick, the gate segment in the accent |
| `ring` | all five segments thin, in ink |
| `ring ring--build` | a stage: the build segment thick in ink, the others quiet |

- Use `ring--ground`, `ring--plan`, `ring--build`, `ring--gate` or `ring--teach` for a stage.
- Add two stage classes to show a page that spans two stages.
- Do not combine `ring--mark` with a stage class.
- Do not give each stage its own hue.
- Write the stage name as text next to a stage ring.
- Keep `aria-hidden="true"` on a ring that sits next to its text.
- Give a ring without text `role="img"` and an `aria-label`.

## Plugin marks

The praxisflux mark and each plugin mark are in `lib/html/marks.html`. A mark is the ring with
an emblem in its centre. The emblem is the line drawing. It is also used alone.

1. Copy the `praxisflux:marks-css` region of `lib/html/marks.html` into your page styles.
2. Copy the `praxisflux:mark-<name>` or `praxisflux:emblem-<name>` region into your page body.
3. Do not change the classes or the path data.

The names are `praxisflux`, `grounding-wiki`, `research`, `reorient`, `spec-bridge`, `pdlc`,
`build`, `team-review`, `educate`, `explainer`, `architecture-explorer` and `codebase-to-course`.

Each mark has one stage class. The stage segment takes the accent.

| Stage class | Segment |
|---|---|
| `mark--ground` | first |
| `mark--plan` | second |
| `mark--build` | third |
| `mark--gate` | fourth |
| `mark--teach` | fifth |

- Show the full mark at 24px and above.
- Show the emblem alone below 24px.
- Do not set `fill`, `stroke` colour or `style` on the SVG.
- Keep `aria-hidden="true"` on a mark or emblem that sits next to its name.
- Give a mark or emblem without text `role="img"` and an `aria-label`.
- Remove `aria-hidden="true"` when you add `role="img"`.

## The stamp line

End each page with one stamp line: the ring, then `Made with praxis · <plugin> <version>`.

1. Copy the `praxisflux:mark-css` and `praxisflux:stamp-css` regions into your page styles.
2. Copy the `praxisflux:stamp` region to the end of your page content.
3. Replace `<plugin>` with the plugin name.
4. Replace `<version>` with the plugin version.
