# Logo spike — round 2: the five-segment ring (TASK-0166)

Operator request (2026-12-24): "Let's do another round of emblems and see if we can get it
to do the loop ring segments correctly."

## Settings

Same as round 1: local ComfyUI, template `image_z_image_turbo`, default settings,
1024 × 1024, one image per prompt, no seed set. No outside service.

## Result

| File | Ring wording | Emblem | Segments drawn |
|---|---|---|---|
| `ring-v1.png` | "segmented donut chart with five equal pieces" | open book | broken double ring, no clear count |
| `ring-v2.png` | "loading spinner made of five thick curved dashes" | open book | solid ring with eight ticks |
| `ring-v3.png` | "five thick curved bars … five wide blank gaps" | open book | eight petals |
| `ring-v4.png` | "divided into 5 equal arc segments by 5 wide radial cuts" | open book | four cuts |
| `ring-v5.png` | round 1 seal text plus "a broken ring of five arcs" | book and bulb | solid double ring |
| `ring-v6.png` | "like a circle drawn with a five-dash dashed line", ring only | none | **five**, unequal, thin gaps |
| `ring-v7.png` | v6 plus "very wide gaps" | none | **five**, unequal, thin gaps |
| `ring-v8.png` | v6 wording | small open book | six |
| `ring-v9.png` | v6 wording | small drafting compass | six |
| `ring-v10.png` | v6 wording as a "rubber ink stamp impression" | small open book | solid ring with twelve ticks |

`sheet.png` shows v1–v6. `sheet-b.png` shows v7–v10.

## Observations

- The phrase "a circle drawn with a five-dash dashed line" is the only wording that gave a
  segmented ring. It gave five segments twice, both times with an empty centre.
- With an emblem in the centre, the same wording gave six segments.
- The segments are never equal. The gaps stay thin when the prompt asks for wide gaps.
- The word "stamp" or "seal" brings back a solid ring.
- The model does not count. A correct ring is a matter of luck per image.
- v8 and v9 show the look the direction wants: a flat segmented ring with a small line
  emblem in the centre.

## Prompts

v6:

> Flat vector icon, centered, one colour vermilion red-orange on a plain flat light grey
> background. Only a ring, nothing inside it. The ring is made of exactly five thick arc
> segments of equal length with rounded ends, separated by five equal wide gaps, like a
> circle drawn with a five-dash dashed line. Empty centre. No text, no letters. Minimal,
> geometric, crisp edges.

v8 (v9 replaces "open book" with "drafting compass"):

> Flat vector icon, centered, one colour vermilion red-orange on a plain flat light grey
> background. A ring made of exactly five thick arc segments of equal length, separated by
> five equal wide gaps, like a circle drawn with a five-dash dashed line. In the empty centre
> of the ring, one small simple open book icon, not touching the ring. Nothing else. No
> second circle, no text, no letters. Minimal, geometric, crisp edges.

v1–v5, v7 and v10 are variations of these two. Each changes only the ring wording shown in
the table.
