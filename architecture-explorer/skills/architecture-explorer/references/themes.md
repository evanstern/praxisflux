# Themes

The orchestrator writes the chosen theme into `intake.md`.
The builder puts the theme tokens in the page as CSS variables.
Every site has a light theme and a dark theme.

## Neutral theme (default)

The Neutral theme is the praxis suite palette.
Copy each value exactly.

| Token | Role | Light | Dark |
|---|---|---|---|
| `--bg` | page ground, stage | `#E9E9E9` | `#1C1C1C` |
| `--card` | panels, boxes, drawer | `#F5F5F5` | `#252525` |
| `--chip` | chips, code blocks | `#DEDEDE` | `#151515` |
| `--ink` | text, edges | `#1B1B1B` | `#E8E8E8` |
| `--muted` | secondary text | `#4F4F4F` | `#ABABAB` |
| `--line` | 1px line | `#C4C4C4` | `#3B3B3B` |
| `--line-strong` | emphasised line | `#757575` | `#787878` |
| `--dot` | dotted grid | `#ABABAB` | `#4A4A4A` |
| `--accent` | links, the tour step | `#A8321A` | `#F07A5C` |
| `--accent-ink` | text on an accent fill | `#FFFFFF` | `#1F0D08` |
| `--callout-bg` | accent tint | `#F1DAD3` | `#40221A` |
| `--focus` | focus ring | `#1F5FBF` | `#8AB4F8` |
| `--good` | good status | `#1F5F33` | `#86C794` |
| `--ok-bg` | good status tint | `#D8E8D8` | `#1D2E21` |
| `--warn` | caution status | `#754B00` | `#E2B55A` |
| `--warn-bg` | caution status tint | `#F0E2BE` | `#33290F` |
| `--bad` | bad status | `#8A1546` | `#F28AB0` |
| `--bad-bg` | bad status tint | `#F2D9E0` | `#3A1A28` |
| `--later` | later, to be decided | `#50506C` | `#B0AED2` |
| `--later-bg` | later tint | `#E0E0E8` | `#29293A` |
| `--accent2` | second accent, safe as text | `#1F5F33` | `#86C794` |
| `--series-1` | zone tile, graphics only | `#2F5F8A` | `#6FA3D6` |
| `--series-2` | zone tile, graphics only | `#A86A0C` | `#DDA44C` |
| `--series-3` | zone tile, graphics only | `#23786A` | `#58BFAA` |
| `--series-4` | zone tile, graphics only | `#7B4F96` | `#BE8AD0` |
| `--series-5` | zone tile, graphics only | `#5C7420` | `#A6BF57` |

The type tokens are the same in both themes:

```css
--serif:"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif;
--sans:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
--mono:ui-monospace,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace;
```

No external request is allowed.

## Roles

Follow this table for every element.

| Element | Rule |
|---|---|
| Page ground, stage | `--bg`; the stage carries a dotted grid in `--dot` |
| Panels, boxes, drawer | `--card` fill, `--line-strong` 1px stroke |
| Text, secondary text | `--ink`, `--muted` |
| Edges, arrow heads | `--ink`; a dashed edge uses `--line-strong` |
| Actor pill | `--ink` fill, `--bg` text |
| Group | `--line` stroke, no fill; title in `--ink` |
| Links | `--accent` |
| Primary button | `--ink` fill, `--bg` text; hover `--accent` fill, `--accent-ink` text |
| Lit by the tour | `--callout-bg` fill, 2.5px `--accent` stroke, a "Step" tab in `--accent` with `--accent-ink` text |
| Step badge | `--ink` fill, `--bg` text |
| Lit step badge | `--accent` fill, `--accent-ink` text |
| Selected | 2.5px `--ink` stroke and four `--ink` corner handles; no color change |
| Later, to be decided | `--later-bg` fill, dashed `--later` stroke, the word "Later" |
| Focus | visible `--focus` ring |
| Stage scroll cue | edge fade from `--bg`, with a 3px `--line-strong` outer border |
| Series, zone tiles | `--series-1` … `--series-5`, graphics only |

- Do not use a series token as a text color.
- Do not let color alone carry a meaning.
- Do not add a ground switch.

## Custom theme

A custom theme replaces three tokens only: `--accent`, `--accent-ink` and `--callout-bg`.
Set the three tokens for light and for dark.
Keep every other token from the Neutral theme.

1. Ask the user for one accent hex value.
2. Use that value as the light `--accent`.
3. For the dark `--accent`, mix it toward white until it passes the checks.
4. Set `--accent-ink` to white or to a near-black, whichever passes.
5. For the light `--callout-bg`, mix the accent 80% toward `#F5F5F5`.
6. For the dark `--callout-bg`, mix the accent 75% toward `#252525`.

Run these contrast checks in both themes.
Each pair must reach 4.5:1.

- `--accent` on `--bg`.
- `--accent` on `--card`.
- `--accent-ink` on `--accent`.
- `--ink` on `--callout-bg`.

If a pair fails, darken or lighten the accent.
Tell the user the value you used.

## Image palette

Images are static files.
They must read on the light stage and on the dark stage.

- Use greys between `#F5F5F5` and `#757575`: `#F5F5F5`, `#DEDEDE`, `#C4C4C4`, `#ABABAB`, `#757575`.
- Add one small highlight in the light `--accent` value: `#A8321A` in the Neutral theme.
- Use no other hue.
