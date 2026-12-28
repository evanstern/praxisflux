# Images

Each zone, each component and the root get an illustration. It shows on the Overview map tiles and at the top of the details panel. The image agent makes them with the tool the user chose at intake. With no image tool, it draws SVG icons.

## Set list

Write `work/images/list.json`: one entry per image, `{ "file": "<img key>", "subject": "…", "size": "1024x1024" }`.
- The root's hero is 1536×1024.
- Use the `img` keys from the content files.
- Components that share a concept can share an image. Name it once and reuse the key.
- Subjects must be **minimal and literal**: one main object for the thing's job, plus at most 2 small supporting shapes. Examples:
  - a database: three stacked discs with a small lightning bolt;
  - a gateway: one wide doorway with an arrow splitting into three small doors;
  - a key service: a key through a padlock.

## Shared style brief

Write the brief to `work/images/brief.md` and pass it to every image job unchanged, so the set looks like one family.

- Isometric 3D with a soft matte clay look: simple geometric shapes, rounded edges, soft light from the top left, a very soft contact shadow.
- One main object per tile. No people, plants or clutter. Think "app icon in isometric", not "diorama".
- **The same base in every image:** a flat square slab seen in isometric view, about 70% of the image width and about 8% tall. Use `#DEDEDE` on top and `#ABABAB` on the side edge. Center it horizontally, with its center at about 62% of the image height.
- **Strict palette:** greys between `#F5F5F5` and `#757575` only, plus one small highlight in the accent color at most. No other hues. `themes.md` states the values.
- The image must read on the light stage and on the dark stage.
- **No text, letters, numbers, logos or brand marks.** No AWS, Microsoft or vendor logos.
- **Transparent background:** RGBA PNG with corner alpha 0. If the tool can't do transparency, generate on pure white `#FFFFFF` and remove the background.
- 1024×1024, or 1536×1024 for the hero. Plenty of empty space, nothing cut off.
- Ask for images that match a page ground of the theme's light `--bg` value (`themes.md`). Do not paint that ground into the image.
- Ask for no blue or yellow cast, unless the custom theme asks for it.

Write this line in `work/images/brief.md` only on a run that makes every image in `images/list.json`:

```
Theme ground: <hex of --bg, light mode>
```

On a run that makes some images, leave the `Theme ground:` line as it is.
Do not add the line on that run.

Make one anchor image first, usually a data-store tile. Check it, then use it as a style reference for the rest.

## Old-theme image set

An **old-theme image set** exists when both conditions are true:
- `site/img/` holds images;
- `work/images/brief.md` has no `Theme ground:` line, or its hex differs from the current theme's `--bg`.

Compare with the light-mode `--bg` value in `themes.md`.
The user decides what happens to an old-theme image set (`SKILL.md`, "Updating an explorer later").

## Providers

Ask at intake which one the user has, then check that it is really available before relying on it. Run every provider in batches of about 10 images per job. Jobs can run in parallel when the tool allows.

### Codex CLI (OpenAI Codex with built-in image generation)
- Check: `command -v codex`, then `codex features list | grep image_generation` (it should say `true`).
- Run one job per batch. Pass the anchor image as a style reference with `-i` once it exists:
  ```bash
  codex exec --skip-git-repo-check -s workspace-write -C "<OUT>/work/images" \
    -i "<OUT>/work/images/src/<anchor>.png" -o "<OUT>/work/images/codex-<batch>.txt" "<task>"
  ```
- The task text:
  - generate these files with your built-in image generation tool, following `brief.md`;
  - save them as `src/<file>.png` and write nowhere else;
  - verify size, mode and corner alpha with Pillow (`python3 -I`);
  - report each file;
  - if image generation is not available, say so plainly and do not draw substitutes.
- Flags change between Codex versions. If `exec` rejects a flag, read `codex exec --help` and adapt.
- If Codex says it has no image tool, fall back.

### OpenAI Images API
- Check: `OPENAI_API_KEY` is set (never print it).
- Ask the user which image model their account offers, or list the models with the API. Use the current GPT Image model and request a transparent background when the model supports it.
- Write a small Python script in `work/images/` that calls the API for each list entry and saves PNGs to `src/`.

### Google Gemini or Imagen API
- Check: `GEMINI_API_KEY` or `GOOGLE_API_KEY`.
- Use the image model the user names. When there is no transparency option, remove the white background afterwards.

### ComfyUI (local)
- Check: the `mcp__comfy-mcp__*` tools are available, or `http://127.0.0.1:8188/system_stats` answers.
- Confirm that an image model is installed before you rely on ComfyUI. A server with empty model folders cannot generate.
  - With the tools, call `search_models` with `folder` set to `diffusion_models`, then `checkpoints`.
  - Without the tools, ask the user which image model is installed.
- Never download a model without the user's consent. State the model name and size when you ask.
- A text-only local model is not an image provider. An Ollama vision or chat model returns text only.
- Generate each image on a pure white `#FFFFFF` background.
- Save each result as `src/<file>.png`.
- Remove the background before you run `images_to_webp.py`. Flood-fill from the four corners to alpha 0, with a tolerance of about 15. A larger tolerance removes the `#F5F5F5` faces:
  ```python
  from PIL import Image, ImageDraw
  im = Image.open(path).convert("RGBA")
  w, h = im.size
  for xy in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
      if im.getpixel(xy)[3]:  # skip a corner that is already clear
          ImageDraw.floodfill(im, xy, (255, 255, 255, 0), thresh=15)
  im.save(path)
  ```

### Local tool or skill
- Examples: a `gen-image` skill or an MCP image server.
- Use the user's command or skill exactly as they describe it.
- Generated images usually lack alpha, so remove the white background (Pillow: flood-fill from the corners).

### No image tool → SVG icons
The image agent itself draws one SVG per entry, 512×512 viewBox, saved as `src/<file>.svg`:
- the same isometric slab at the bottom: a diamond at 62% of the height, a `#DEDEDE` top and an `#ABABAB` edge;
- the object built from 3 to 8 simple shapes in the image palette, with flat shading (top face light, left mid, right dark);
- color every shape with a CSS class from a `<style>` inside the file;
- put no `var()` in a presentation attribute;
- no text, no gradients that need IDs shared across files, and a unique id prefix per file;
- they must look like one set: same slab, same stroke rules (none, or 2px of the darkest shade), same light direction.

The site uses `img/<key>.svg` when `images.mode` is `svg`.

## After generation

Run:
```bash
python3 -I ${CLAUDE_PLUGIN_ROOT}/scripts/images_to_webp.py <OUT>/work/images/src <OUT>/site/img <OUT>/work/checks/contact-sheet.png
```

For PNGs, it:
- checks that every file in `list.json` exists;
- checks RGBA and that the corner alpha is 0;
- resizes to 640px wide (1200 for the hero) and saves WebP at quality 82;
- builds a contact sheet.

For SVGs, it copies them as they are.

Then look at the contact sheet:
- Redo any image that breaks the style (text visible, off-palette, a different slab, cut off).
- If more than 1/3 fail twice, switch that batch to SVG icons and tell the user.
- Every image must be original: never copy logos or a reference image's content.
