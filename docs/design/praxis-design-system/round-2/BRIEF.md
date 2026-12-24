# Praxis design system — round 2 brief (TASK-0165)

Round 1 offered A · Ledger, B · Chassis and C · Loop. The operator did not pick one. The
operator named a hybrid (2026-12-24, in chat). Round 2 builds that hybrid as one option.

## Operator feedback on round 1 (verbatim points)

- Ledger: "I see the reasoning behind almost all of Ledger's design choices. The simplicity
  and ease of readability are a big factor in its favor."
- Ledger's background: "The off-white background is honestly not my favorite as I generally
  feel that graytones are the easiest on the eyes and least distracting."
- Chassis: "I like Chassis' Architecture explorer surface (particularly the bullet graph
  background)." (The dotted grid behind the diagram.)
- Loop: "I'm actually a fan of the loop's clever use of the loop icon/logo to display
  things like 'stage choices'."
- Summary: "Overall I like Chassis' background and lines, Ledger's spacing and typography
  (and colors, but that may change based on background), and Loop's use of the 'loop' icon."

## Option D · Hybrid — what comes from where

| Axis | Source | Rule |
|---|---|---|
| Background and surfaces | B · Chassis | Grey tones, not paper. No warm off-white. |
| Lines, borders, corner ticks, dotted grid on diagram stages | B · Chassis | 1px lines; the dotted grid sits behind the explorer diagram. |
| Architecture-explorer surface layout | B · Chassis | Its diagram, tour panel and details panel arrangement. |
| Type: stacks, scale, small-caps eyebrows, tabular numerals | A · Ledger | Serif display and headings, system sans body, mono for receipts. |
| Spacing rhythm and page layout (section rail, hairline rules) | A · Ledger | |
| Colour: accent and status | A · Ledger | Vermilion accent, re-tuned for grey. Re-check every pair for 4.5:1. |
| Loop mark and stage indicator | C · Loop | A five-segment ring. It is the suite mark, and it shows a surface's stage. |

## Open axis shown inside the option

The operator said the colours may change with the background. The option file carries a
second switch, "Ground": **Neutral grey** and **Cool slate**. Each ground has its own light
and dark token set. The accent and status colours are re-tuned per ground.

## Unchanged from round 1

Binding constraints C1–C7, the seven sections, and the exact copy: see
`../round-1/BRIEF.md`.

## Output

`docs/design/praxis-design-system/round-2/d-hybrid.html`.
