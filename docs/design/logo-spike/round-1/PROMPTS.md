# Logo spike — round 1 samples (TASK-0166)

Concept (operator choice, 2026-12-24): **Seal with ring**.

## Settings

- Local ComfyUI 0.50.0 on this machine. No outside service.
- Template `image_z_image_turbo`, default settings, 1024 × 1024.
- Models: `z_image_turbo_bf16.safetensors`, `qwen_3_4b.safetensors`, `ae.safetensors`.
- One image per prompt. No seed was set.

## Prompt

Shared text, with `<EMBLEM>` replaced per file:

> A single round ink stamp seal, flat vector logo style, centered. The outer border is a
> thick ring broken into exactly five equal curved segments with small gaps between them.
> Inside the ring, a simple bold emblem: <EMBLEM>. Printed in one colour, vermilion
> red-orange ink, with slight dry rubber-stamp ink texture and tiny imperfections. Plain
> flat light grey background. No text, no letters, no words. Minimal, geometric, high
> contrast, lots of empty space around the seal.

| File | `<EMBLEM>` |
|---|---|
| `seal-praxisflux.png` | a circular arrow loop closing on itself |
| `seal-explainer.png` | an open book with a small lightbulb above it |
| `seal-architecture-explorer.png` | a drafting compass drawing over three small connected boxes |
| `seal-grounding-wiki.png` | a map pin anchored into a stack of three pages |

`sheet.png` shows all four at half size.

## Observations

- The one-colour seal reads as a family. The emblems are clear and distinct.
- The model ignored "five segments". Every border is a solid double ring.
- The images are raster on a baked grey background. They cannot follow light and dark.
