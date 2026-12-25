# Logo spike — findings (TASK-0166)

## Can generated images serve as final marks?

No. Use them as sketches.

- **Self-containment.** A page may load nothing external. A 1024px PNG embedded as data
  adds about 1 MB to every page. A mark must also stay sharp at 16px.
- **Light and dark.** Each image has a grey ground baked in. It cannot follow the theme.
- **Colour.** Each image is one fixed ink colour. The design system takes colour through
  CSS tokens.
- **Accuracy.** The model does not count. It drew the five-segment ring correctly in two of
  ten tries, and never with an emblem inside (`round-2/PROMPTS.md`).

## What the spike did settle

- The concept: a seal with a ring (operator, 2026-12-24: "Seal with ring").
- The look: a flat five-segment ring with a small line emblem in the centre. The operator
  named `round-2/ring-v8.png` and `round-2/ring-v9.png` as the best (2026-12-24: "Agreed, v8
  and v9 are the best and with SVG we can add different colors.").
- Emblems that read clearly in round 1: a closing loop arrow (praxisflux), an open book
  with a lightbulb (explainer), a drafting compass over boxes (architecture-explorer), a map
  pin in a stack of pages (grounding-wiki).

## Recommended path to final assets

1. Draw each mark by hand as inline SVG. The ring is the five-segment ring that spec 081
   ships in `lib/html/base.html` (`praxisflux:mark`). The emblem sits in its centre.
2. Colour every part through CSS classes that read the suite tokens. The marks then follow
   light and dark, and a ring segment can take a second colour.
3. Use ComfyUI only to sketch an emblem for a plugin that has none yet: build,
   codebase-to-course, educate, pdlc, reorient, research, spec-bridge, team-review.
4. Ship the marks through `lib/`, vendored into each plugin, like the ring.

## Follow-up task

"design: draw the praxisflux and per-plugin marks as SVG". It depends on TASK-0165, which
ships the ring. It is not carded yet. Carding it needs the operator's approval.
