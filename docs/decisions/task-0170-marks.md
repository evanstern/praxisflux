# Decision: the praxisflux and plugin marks (TASK-0170)

Date: 2026-12-29. Decided by the operator in chat, on round 1
(`docs/design/marks/round-1.html`). Operator's words: "Yours, but educate - A".
"Yours" refers to the picks and the two recommendations the orchestrator listed.

## Chosen emblems

| Mark | Option | Emblem | Stage segment |
|---|---|---|---|
| praxisflux | A | Closing loop arrow | gate |
| grounding-wiki | A | Map pin | ground |
| research | A | Magnifier | ground |
| reorient | A | Compass needle | plan |
| spec-bridge | B | Board columns | plan |
| pdlc | B | Lanes that merge | plan |
| build | B | Bricks | build |
| team-review | B | Checked clipboard | gate |
| educate | A | Mortarboard | teach |
| explainer | A | Open book | teach |
| architecture-explorer | B | Linked boxes | teach |
| codebase-to-course | A | Code with a play mark | teach |

## Chosen colouring

The ring is ink. One segment takes the accent: the stage of the loop where the plugin
works. The emblem is ink. The praxisflux mark keeps the gate segment in the accent, like
the suite mark that ships today.

## Chosen small-size rule

Show the full mark (ring and emblem) at 24px and above. Below 24px show the emblem alone.

## Rejected

- The other option of each pair. Three were weak drawings as well: spec-bridge A (the
  bridge sits low), build A (the hammer reads as a bolt), team-review A (the people read
  as a face).
- All-accent colouring (the look of `logo-spike/round-2/ring-v8.png`). It carries no stage
  and it is one flat colour.
- The thin ring for small sizes. The emblem is still too small at 16px.
- Generated images as final marks (`docs/design/logo-spike/FINDINGS.md`).

## Constraints the marks must keep

- Inline SVG. No image file, no external host, no font.
- Colour only through CSS classes that read the suite tokens of `lib/html/base.html`.
  Each mark follows light and dark.
- A graphic part reaches 3:1 against its ground (operator, 2026-12-24: "Graphics only, 3:1").
- The ring geometry is the ring that ships in the `praxisflux:mark` region. Do not redraw it.

## Open questions for implementation

- Where each plugin shows its own mark. This task ships the marks through `lib/`. It does
  not change any page stamp.
