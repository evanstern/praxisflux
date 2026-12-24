# Themes

The orchestrator writes the chosen theme into `intake.md`. The builder puts it in `:root` as CSS variables, and the image brief uses the same hex values. The site is light-themed only.

| Variable | Use | Neutral (default) |
|---|---|---|
| `--ink` | text, header band | `#111827` |
| `--brand` | actor pills, edges, selected | `#2563EB` |
| `--brand-d` | group titles, links | `#1E40AF` |
| `--brand-l` | hover, lit stroke | `#3B82F6` |
| `--tint` | group stroke, label stroke | `#DBEAFE` |
| `--tint-s` | box stroke | `#93C5FD` |
| `--soft` | pale fills, selected box | `#EFF6FF` |
| `--scene-a` / `--scene-b` | stage gradient | `#E0E7FF` / `#F8FAFC` |
| `--accent` | primary buttons, lit tiles, step badges | `#FACC15` |
| `--muted` | secondary text | `#4B5563` |
| `--line` | borders | `#D1D5DB` |
| `--later` | dashed "later" stroke and fill | `#9CA3AF` / `#F9FAFB` |
| `--dash` | dashed edges | `#6B7280` |

Font: the system font stack `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. No external request is allowed.

Image palette:
- Neutral: blue `#3B82F6`; shades `#2563EB` and `#1E40AF`; ink `#111827`; light blue `#DBEAFE`; `#F8FAFC`; white; one yellow `#FACC15` highlight.

For a custom brand, ask for at least a main color, a dark text color and an accent. Derive the rest:
- shades: mix the main color 15% and 30% toward black;
- light: mix it 80% and 90% toward white.

Check contrast: text on white must reach 4.5:1, and white text on the brand color must reach 4.5:1. If it doesn't, darken the brand color for those uses.
