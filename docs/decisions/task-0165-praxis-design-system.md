# Decision — the praxis design system direction (TASK-0165)

- **Decided by:** the operator, 2026-12-24, in chat.
- **Question asked:** "Does the round 2 hybrid stand as the praxis design direction?"
- **Answer, verbatim:** "Yes, neutral grey".
- **Scope (operator, 2026-12-24):** "Whole suite" — one design system for every
  page-building plugin: explainer, architecture-explorer, codebase-to-course and research
  `vault-artifact`. The educate deck template is a fifth consumer through the stamped tokens.

## Chosen

**Option D · Hybrid, on the Neutral grey ground.**
Reference file: `docs/design/praxis-design-system/round-2/d-hybrid.html`, with the Ground
switch set to "Neutral grey". That file is the visual source of truth for the spec.

What the direction is:

| Axis | Rule |
|---|---|
| Ground | Neutral grey tones. Light: page `#E9E9E9`, surface `#F5F5F5`, ink `#1B1B1B`, line `#C4C4C4`. Dark: page `#1C1C1C`, surface `#252525`, ink `#E8E8E8`, line `#3B3B3B`. |
| Lines | 1px lines. A dotted grid sits behind diagram stages. |
| Type | Serif display and headings (`"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif`). System sans body. System mono for receipts and code. |
| Spacing | An eight-step scale from 0.25rem to 4.5rem. Radius 2px and 4px, plus a pill. |
| Accent | One accent, vermilion. Light `#A8321A`, dark `#F07A5C`. It marks links and "the tour is here". |
| Selection | Ink, with a 2.5px stroke and four corner handles. No colour. |
| Status | good, caution, bad and later, each with a foreground and a tint background. |
| Series | Five series colours per mode for diagrams and charts. |
| Mark | A five-segment ring. It is the suite mark. On a surface it shows the stage, with the current segment drawn thick in ink. |
| Stamp | Each surface ends with one stamp line, for example "Made with praxis · explainer 2.0.0". |

The full token set, light and dark, is the `:root` block and its dark counterparts in the
reference file. Token names there use the `--px-` prefix.

## Rejected, and why

- **A · Ledger** (`round-1/a-ledger.html`) — paper and ink, serif, vermilion accent.
  Rejected as a whole for its ground: "The off-white background is honestly not my favorite
  as I generally feel that graytones are the easiest on the eyes and least distracting."
  Its type, spacing and accent were kept.
- **B · Chassis** (`round-1/b-chassis.html`) — slate, mono labels, cobalt and amber.
  Not chosen as a whole. Its grey ground, lines, dotted grid and architecture-explorer
  arrangement were kept. Its mono-label type and cobalt/amber palette were not.
- **C · Loop** (`round-1/c-loop.html`) — five stage hues, rounded forms.
  Not chosen as a whole. Its ring was kept as the mark and stage indicator. Its five stage
  hues and rounded forms were not.
- **Cool slate ground** (the second ground in `round-2/d-hybrid.html`).
  The operator chose Neutral grey over it. Do not ship a ground switch.

Do not "improve" the design back toward a warm paper ground, a blue-tinted ground, a
per-stage colour code or mono headings. Each was shown and declined.

## Modifications asked for

None on top of option D. The operator's round 1 feedback is recorded in
`docs/design/praxis-design-system/round-2/BRIEF.md` and is already built into option D.

## Constraints the implementation must keep

From `docs/design/praxis-design-system/round-1/BRIEF.md`:

- **C1** No external load of any kind. System font stacks only.
- **C2** Light and dark. Follow the OS. An on-page toggle overrides the OS in both directions.
- **C3** Text contrast at least 4.5:1 in both modes. Minimum text size 12px. Visible focus
  rings. Respect reduced motion.
- **C4** Colour reaches pages through CSS custom properties. Component CSS carries no
  literal colour.
- **C5** `var()` does not resolve in SVG presentation attributes. Diagrams take colour
  through CSS rules or computed values.
- **C6** Each plugin stays independently installable. A shared asset ships vendored through
  `lib/`. No runtime cross-plugin lookup.
- **C7** Status colours, a "later" treatment and five series colours exist.

## Known flaws in the reference file

- The fixed Ground/Theme switch bar covers part of the swatch grid. The bar is a
  design-round device. Shipped pages carry a theme toggle only.
- `--px-bad` (`#8A1546`) sits close to `--px-accent` (`#A8321A`). Only the chip shape
  separates them.
- Contrast figures were computed from declared token pairs, not sampled from pixels. The
  lowest declared pair on Neutral grey is 4.98:1 (light) and 5.23:1 (dark).
- Diagrams and charts scroll sideways at 390px.

## Open questions the spec must settle

1. **Palette policy.** `docs/skill-patterns.md` §8 says token names are shared and palette
   values stay per-plugin. A suite palette changes that policy.
2. **Token names.** Consumers use `--ex-*` (explainer), `--color-*` (course) and bare names
   (`lib/html/base.html`, explorer). Decide the canonical names and the migration.
3. **codebase-to-course.** It loads Google Fonts, and its `SKILL.md` bans cold whites and
   blues. C1 removes its webfonts. Decide whether a neutral grey ground breaks the ban.
4. **architecture-explorer dark mode.** It is light-only today. C2 gives it a dark mode.
5. **Bad versus accent.** Decide whether to move `--px-bad` further from the accent.
6. **The mark.** The final ring and per-plugin marks come from the logo spike (TASK-0166).
   Decide what the design system ships before that spike ends.
7. **Delivery size.** Four plugins and one template change. Decide whether one task carries
   all of it or whether the spec's phases split into follow-up tasks.
