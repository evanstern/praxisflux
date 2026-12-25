# Site specification

The builder agent writes `site/index.html` and `site/app.js` from scratch, following this spec. `site/data.js` already exists (`window.EXPLORER`, see `data-contract.md`) and must not be edited by hand. Fix content upstream instead.

Constraints:
- Plain HTML, CSS and vanilla JS. No framework, no build step, no npm packages.
- It must work from `file://` and inside a claude.ai artifact.
- No external request is allowed. The site loads no web font, no CDN file and no remote image.
- Use `--serif` for headings, `--sans` for body text and `--mono` for code. `themes.md` states the three stacks.
- Documentation links are plain links that the reader chooses to open.
- All CSS goes in one `<style>` in `index.html`; the exporter copies it.
- Load the scripts in this order at the end of `<body>`: `data.js`, then `app.js`. Wrap `app.js` in a block `{ … }` so it creates no globals.
- Support the light theme and the dark theme. See "Themes" below.

## Themes

- Take every color from a token in `themes.md`.
- Follow the role table in `themes.md` for every element.
- Write no literal color outside the token blocks.
- The export code is the one exception: it writes the light values (`drawio-export.md`).
- Write four token blocks, in this order:
  1. `:root` with the light values;
  2. `@media (prefers-color-scheme: dark)` with `:root` and the dark values;
  3. `:root[data-theme="dark"]` with the dark values;
  4. `:root[data-theme="light"]` with the light values.
- Set `color-scheme` to `light` or `dark` in each block.
- Follow the OS theme by default.
- Put a theme toggle button (`#themebtn`) in the header.
- On a click, set `data-theme` on `<html>` to the opposite of the visible theme.
- Store the choice in `localStorage` (key `ax-theme`).
- Apply a stored choice when the page loads.
- Wrap every storage access in try/catch.
- Color SVG shapes with CSS classes.
- Do not put `var()` or a literal color in an SVG presentation attribute.
- Give each arrow head marker shape a class.

## Page structure

1. **Header** (on `--bg`, with a 1px `--line-strong` rule below):
   - a small "draft" pill (`--card` fill, `--line-strong` stroke);
   - the title (`meta.title`) and a one-line intro;
   - on the right, the controls:
     - a **Detail** segmented control: `Overview | Intermediate | Technical | System`, each a `<button data-level="b|i|t|s" aria-pressed>`;
     - a **▶ Watch a request** primary button (`#tourbtn`);
     - the theme toggle (`#themebtn`), with a text label;
     - an export group (`#dgexp`, hidden except on System): **Download for draw.io** (`#dg-svg`), **Download PNG** (`#dg-png`), **Copy draw.io XML** (`#dg-xml`), and a status line (`#dgstatus`, `aria-live`).
2. **Main**:
   - a stage (`section.stage`, `--bg` with a dotted grid in `--dot`) with a breadcrumb pill floating top-left (`#crumbs`), the map `<svg id="map">` containing `<g id="world">` and `<g id="tourlayer">`, and the tour box (`#tourbox`);
   - beside it, the details panel (`aside#panel`).
3. **Glossary section** (`#glossary`): a heading, a lead line, a search input (`#gsearch`, with a visually hidden label), and a card grid (`#glist`).
4. **Footer**: `meta.footer`, the generation date, and the list of sources only when `meta.sources` has entries.
5. **Stamp line**: the last element of the page. See "Stamp line" below.

Remember the level in `localStorage` (key `ax-level`), with Technical as the default. Wrap storage access in try/catch.

## Stamp line

- End the page with one stamp line.
- Copy the CSS below into the `<style>` without changes.
- Copy the markup below to the page foot.
- Replace `<version>` with the `version` value in `${CLAUDE_PLUGIN_ROOT}/.claude-plugin/plugin.json`.

```css
.ring{display:block;flex:none;width:24px;height:24px}
.ring .arc{fill:none;stroke:var(--ink);stroke-width:2.5;stroke-dasharray:16 84}
.ring .a1{stroke-dashoffset:8}
.ring .a2{stroke-dashoffset:-12}
.ring .a3{stroke-dashoffset:-32}
.ring .a4{stroke-dashoffset:-52}
.ring .a5{stroke-dashoffset:-72}
/* a stage: the named segment is thick ink, the others are quiet */
:is(.ring--ground,.ring--plan,.ring--build,.ring--gate,.ring--teach) .arc{stroke:var(--line-strong)}
.ring--ground .a1,.ring--plan .a2,.ring--build .a3,.ring--gate .a4,.ring--teach .a5{
  stroke:var(--ink);stroke-width:6}
/* the suite mark: all segments thick, the gate segment in the accent */
.ring--mark .arc{stroke-width:6}
.ring--mark .a4{stroke:var(--accent)}
.stamp-line{display:flex;align-items:center;gap:.5rem;margin:0;font-family:var(--mono);
  font-size:.75rem;line-height:1.4;color:var(--muted)}
.stamp-line .ring{width:16px;height:16px}
```

```html
<footer class="stamp-line">
  <svg class="ring ring--mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <circle class="arc a1" cx="16" cy="16" r="12" pathLength="100" transform="rotate(-90 16 16)"/>
    <circle class="arc a2" cx="16" cy="16" r="12" pathLength="100" transform="rotate(-90 16 16)"/>
    <circle class="arc a3" cx="16" cy="16" r="12" pathLength="100" transform="rotate(-90 16 16)"/>
    <circle class="arc a4" cx="16" cy="16" r="12" pathLength="100" transform="rotate(-90 16 16)"/>
    <circle class="arc a5" cx="16" cy="16" r="12" pathLength="100" transform="rotate(-90 16 16)"/>
  </svg>
  <span>Made with praxis · architecture-explorer <version></span>
</footer>
```

## Overview level (isometric map)

- Use a 1480×950 viewBox. A zone at grid cell (gx, gy) sits at `x = 630 + (gx − gy)·350`, `y = 255 + (gx + gy − 1)·170`.
- Widen the viewBox when a tile or its label falls outside it.
- Draw `roads` first: thick `--card` lines with a dashed `--line-strong` center line between zone centers.
- **Zone tile:**
  - an isometric diamond (`polygon`), half-width 0.54·size and half-height 0.29·size, under the zone's image (`img/<img>.webp`, or `.svg` in icon mode), with size 240;
  - fill the diamond with a series token, by zone order: `--series-1` to `--series-5`, then repeat;
  - under it, a `--card` label pill with a `--line-strong` stroke, with the name (24px, weight 800) and the `sub` split on " · " (18px, weight 600);
  - draw tiles back to front: sort by `gx + gy`;
  - the art lifts 10px on hover and focus.
- **Click a zone to zoom in.**
  - Animate a scale-and-fade transition from the zone's position.
  - Then draw a floor (a big isometric diamond with thickness, `--card` fill and `--line-strong` stroke) with the zone's children laid out as tiles: up to 3 in one row, otherwise 2 rows.
  - Breadcrumb: `System › Zone › Component`. Click a breadcrumb to go up, and Esc goes up one level.
- When labels get small on narrow maps, scale them up: `LS = clamp(0.75 / (mapWidth / 1480), 1, 1.5)`. Add row spacing to match, and redraw when the map is resized (ResizeObserver). Grow the viewBox height when the scaled labels need it rather than letting the bottom row clip.

## Diagram levels (Intermediate, Technical, System)

- Render `diagrams[level]` as SVG, with viewBox `0 0 w h`. Background: `--bg` with a dot pattern in `--dot`.
- **Groups:** a rounded rect (rx 18, no fill, `--line` stroke). Title 17px bold `--serif` in `--ink`, subtitle 13px `--muted`; right-aligned when `end`.
  - `kind: acct`: no fill, heavy dashed `--line-strong` stroke.
  - `kind: tbd`: `--later-bg` fill, dashed `--later` stroke, the word "Later" after the subtitle.
  - A group with a `node` makes its title a button that opens that node.
- **Boxes:** a rounded rect (rx 12) with a `--card` fill and a 1px `--line-strong` stroke.
  - Title 16px weight 800, subtitle 13px weight 600 `--muted`, both centered.
  - **Wrap text by measured width** (canvas `measureText` with the page font), at the box width minus 28px. If one word is wider than that, break it after a hyphen, a slash or a dot.
  - `db`: add a curved cap line near the top. `actor`: a pill with an `--ink` fill and `--bg` text.
  - `later`: `--later-bg` fill, dashed `--later` stroke, with a small "Later" tag above its top-right corner. Legend boxes get no tag. The tag's `rect.ltag` sits inside the box `g`, but its "Later" `<text class="ltagt">` is drawn in a layer after all boxes (outside the `g`), so the text-fit check only measures the box's own text.
  - Hover and focus thicken the stroke.
  - **Selected:** draw a 2.5px `--ink` stroke and four `--ink` corner handles (9px squares). Do not change a color.
  - Draw the handles after the shape `<rect>`.
  - A selected group or tile follows the same rule.
- **Edges:**
  - orthogonal 1px `--ink` paths with an `--ink` arrow marker;
  - use `pts` when present; otherwise route from the anchors (`fa`/`ta` sides, `fo`/`tof` offsets, `mx`/`my`) as an L or Z shape;
  - `dash` is a dashed `--line-strong` path with a `--line-strong` arrow head.
- **Labels:** a pill (24px tall, rx 12, `--card` fill, `--line-strong` stroke) with 12.5px bold `--ink` text, at `lp` or the middle of the longest segment.
  - With `n`, add a small step badge (`--ink` circle, `--bg` number) at the pill's left.
  - Draw labels after boxes so they stay on top.
- **Clicking a box or group title** opens its node in the drawer. In diagram mode the panel becomes a drawer fixed on the right below the header, with a close ✕ button. Esc closes it.
  - Box-specific `note` text shows first in the drawer, highlighted.
- **Width:**
  - `i` and `t` keep a minimum width (1250px and 1500px) and scroll horizontally inside the stage;
  - `s` scales to the stage width with no horizontal scroll.
- The breadcrumb pill shows "Intermediate view", "Technical view" or "System view", plus a hint: "Click any box for details".

## Details panel

From top to bottom:
1. The image (the zone or component art; the root uses the hero).
2. A product chip (`svc`, `--chip` fill) and the name (h2).
3. `sub`.
4. A **depth switch** with the same 4 levels; System shows the Technical text. It changes the page level too (same as the header control), so the map and the text never disagree.
5. The text for the current level.
6. Technical extras: `tables`, and `code` in a `<pre>` (`--chip` fill, `--mono` text) with a Copy button.
7. **Documentation links**: "Learn more" with ↗, opening in a new tab.
8. "Inside" chips for children, and "Related" chips for `links`. A chip click navigates.

Deep links:
- `location.hash` = node id.
- Opening the page at `#cognito` selects it and opens the drawer on diagram levels.
- Navigating updates the hash, and `hashchange` navigates.

## Tour ("Watch a request")

- Start: close the drawer and keep the current level.
- On Start, return the Overview map to the system root.
- On Start, scroll the stage into view.
- The tour box floats fixed at the bottom center of the window (max 780px wide), and the body gets extra bottom padding while it is open.
- It shows:
  - "Step k of N", plus "Arrows 3, 4" on Technical;
  - the step text for the current level;
  - on Technical, an ordered list of `steps`, each prefixed with arrow-number step badges;
  - the optional callout card;
  - Prev, Play/Pause and Next buttons (Next is the primary button), and a progress bar of N segments.
- Fill a done segment with `--line-strong`. Fill the current segment with `--accent`.
- **Overview:** a dot moves along `path` between zone positions (ease-in-out, 700ms per segment). The moving dot is `--accent`. Light the last zone's tile. Give a zone passed through a dashed 2.5px `--accent` stroke only.
- **Diagrams:**
  - edges whose `tour` includes the step are lit: 2.5px `--accent`, accent arrow head, animated dash flow;
  - edges whose `back` includes the step are drawn reversed;
  - both end boxes of a lit edge are lit;
  - every other edge and label fades to 20% opacity.
- **Lit box or tile:** `--callout-bg` fill, 2.5px `--accent` stroke, and a tab that reads "Step k".
- Fill the tab with `--accent`. Write its text in `--accent-ink`.
- Draw each tab in `#tourlayer`.
- Center a box tab on the top edge of its box. A higher tab covers the group subtitle.
- Draw a tile tab just above the tile art.
- Fill a lit step badge with `--accent`. Write its number in `--accent-ink`.
- A lit actor pill takes the lit fill. Write its text in `--ink`.
- A lit and selected box keeps the lit fill. It takes the `--ink` stroke and the corner handles.
- Each step opens the `focus` node in the panel without opening the drawer.
- **Auto-play** advances every 4.2 seconds and stops on steps with a callout.
- After each step, scroll so the lit boxes are visible above the tour box, horizontally inside the stage too.
- Changing level mid-tour keeps the step and redraws in the new level, except System: switching to System ends the tour. Close ✕ or Esc ends the tour.
- The System level hides the tour button and shows the export group instead.

## Glossary

- One card per component (name; `svc` under it when different; `tag`; up to 3 doc links; a "Show on map →" button), plus one card per `terms.json` entry.
- Skip zones and the root, and drop duplicate terms.
- Sort alphabetically.
- Search matches name, svc, id, tag and `aka`, case- and accent-insensitive.
- "Show on map" selects the node and scrolls to the map.

## System exports

The full algorithm is in `drawio-export.md`. Summary:
- **Download for draw.io:** a standalone SVG of the System diagram, with the draw.io XML in its `content` attribute, saved as `<slug>-system.drawio.svg`, where `<slug>` is the root node id (the PNG is `<slug>-system.png`). It opens in draw.io as an editable diagram and in any browser as a picture.
- **Download PNG:** the same SVG drawn on a canvas at 2× and saved as PNG.
- **Copy draw.io XML:** writes the mxfile XML to the clipboard.
- Saving files: `const DL = await window.claude?.use?.('downloads')`, then `DL.save({ filename, data })`. When `DL` is null (outside claude.ai), fall back to an `<a download>` with an object URL. When neither works, show a message.
- Measure and draw exported text in Arial. Switch the measuring font while generating, then switch it back.

## Accessibility and motion

- Every clickable SVG element has `tabindex="0"`, `role="button"`, an `aria-label`, and Enter/Space activation.
- Focus rings are visible and use `--focus`: a 3px outline, or a stroke on the SVG shape.
- Body text is 17px, and nothing is under 12px.
- Text contrast is at least 4.5:1 in both themes.
- Links use `--accent`.
- A primary button has an `--ink` fill and `--bg` text. On hover it has an `--accent` fill and `--accent-ink` text.
- `prefers-reduced-motion`: no transitions, no dot animation, no dash flow.
- The panel and the tour box use `aria-live="polite"`.

## Responsive

- 1100px and wider: the panel sits in a sticky column beside the map on Overview. Diagram levels use the drawer.
- Narrower than 1100px: one column; the panel goes below the map on Overview.
- The page itself must never scroll horizontally. Only the stage scrolls, on `i` and `t`.

## DOM contract (the verifier depends on it)

- Diagram box:
  - `<g class="dbox …" data-box="<box id>">`, plus `data-id="<node>"` when it has a node;
  - its shape `<rect>` comes first; the "Later" tag rect has class `ltag` (its text `.ltagt` lives outside the `g`, see above);
  - the box's `<text>` elements sit inside the `g`.
- Group: `<rect class="gbox">`, title `<text class="gt">`, subtitle `<text class="gs">`, title wrapper `<g class="dgt" data-id data-box>`.
- Edge path: `<path class="dedge" data-edge="<index in edges>">`.
- Label: `<g class="dlab" data-edge="<index>">`, with its pill `<rect>` first.
- Overview tile: `<g class="tile" data-id>`; its label `<g class="tlabel" data-id>`.
- Lit state classes: `.lit` on boxes, edges, labels and tiles; `.fade` on faded ones.
- The panel gets class `open` when the drawer is shown on diagram levels.
- Theme toggle: `#themebtn`. It sets `data-theme` (`light` or `dark`) on `<html>`.
- Tour box buttons: `[data-t="prev|play|next|close"]`. Header row: `.tourhead`.
- Level buttons: `header [data-level]` and `#panel [data-level]`. The active one has `aria-pressed="true"`.
- IDs: `#map #world #tourlayer #crumbs #panel #tourbox #tourbtn #themebtn #dgexp #dg-svg #dg-png #dg-xml #dgstatus #glossary #glist #gsearch`.
- Glossary card: `#glist .gcard` with an `h3` term.
- `window.__AX = { setLevel, go, startTour, drawioXML }`, exposed for tests only.

## Quality bar

- No console errors.
- No text overflowing its box.
- No element covering another.
- Smooth level switches. Selected state kept across levels when the node exists there.
- The page works with no images (icon mode) without leaving empty holes.
