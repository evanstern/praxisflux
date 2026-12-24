# Site specification

The builder agent writes `site/index.html` and `site/app.js` from scratch, following this spec. `site/data.js` already exists (`window.EXPLORER`, see `data-contract.md`) and must not be edited by hand. Fix content upstream instead.

Constraints:
- Plain HTML, CSS and vanilla JS. No framework, no build step, no npm packages.
- It must work from `file://` and inside a claude.ai artifact.
- No external request is allowed. The site loads no web font, no CDN file and no remote image.
- Use the system font stack: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- Documentation links are plain links that the reader chooses to open.
- All CSS goes in one `<style>` in `index.html`; the exporter copies it.
- Load the scripts in this order at the end of `<body>`: `data.js`, then `app.js`. Wrap `app.js` in a block `{ … }` so it creates no globals.
- Light theme only. Colors come from the theme in `intake.md`, as CSS variables in `:root`.

## Page structure

1. **Header** (dark band):
   - a small "draft" pill;
   - the title (`meta.title`) and a one-line intro;
   - on the right, the controls:
     - a **Detail** segmented control: `Overview | Intermediate | Technical | System`, each a `<button data-level="b|i|t|s" aria-pressed>`;
     - a **▶ Watch a request** button (`#tourbtn`);
     - an export group (`#dgexp`, hidden except on System): **Download for draw.io** (`#dg-svg`), **Download PNG** (`#dg-png`), **Copy draw.io XML** (`#dg-xml`), and a status line (`#dgstatus`, `aria-live`).
2. **Main**:
   - a stage (`section.stage`) with a breadcrumb pill floating top-left (`#crumbs`), the map `<svg id="map">` containing `<g id="world">` and `<g id="tourlayer">`, and the tour box (`#tourbox`);
   - beside it, the details panel (`aside#panel`).
3. **Glossary section** (`#glossary`): a heading, a lead line, a search input (`#gsearch`, with a visually hidden label), and a card grid (`#glist`).
4. **Footer**: `meta.footer`, the generation date, and the list of sources only when `meta.sources` has entries.

Remember the level in `localStorage` (key `ax-level`), with Technical as the default. Wrap storage access in try/catch.

## Overview level (isometric map)

- Use a 1480×950 viewBox. A zone at grid cell (gx, gy) sits at `x = 630 + (gx − gy)·350`, `y = 255 + (gx + gy − 1)·170`.
- Draw `roads` first: thick white lines with a dashed center line between zone centers.
- **Zone tile:**
  - an isometric diamond (`polygon`), half-width 0.54·size and half-height 0.29·size, under the zone's image (`img/<img>.webp`, or `.svg` in icon mode), with size 240;
  - under it, a white label pill with the name (24px, weight 800) and the `sub` split on " · " (18px, weight 600);
  - draw tiles back to front: sort by `gx + gy`;
  - the art lifts 10px on hover and focus.
- **Click a zone to zoom in.**
  - Animate a scale-and-fade transition from the zone's position.
  - Then draw a floor (a big isometric diamond with thickness) with the zone's children laid out as tiles: up to 3 in one row, otherwise 2 rows.
  - Breadcrumb: `System › Zone › Component`. Click a breadcrumb to go up, and Esc goes up one level.
- When labels get small on narrow maps, scale them up: `LS = clamp(0.75 / (mapWidth / 1480), 1, 1.5)`. Add row spacing to match, and redraw when the map is resized (ResizeObserver). Grow the viewBox height when the scaled labels need it rather than letting the bottom row clip.

## Diagram levels (Intermediate, Technical, System)

- Render `diagrams[level]` as SVG, with viewBox `0 0 w h`. Background: a soft gradient plus a dot pattern.
- **Groups:** a rounded rect (rx 18, translucent white, tint stroke). Title 17px bold in the brand dark color, subtitle 13px muted; right-aligned when `end`.
  - `kind: acct`: no fill, heavy dashed brand stroke.
  - `kind: tbd`: light grey fill, grey dashed stroke.
  - A group with a `node` makes its title a button that opens that node.
- **Boxes:** a white rounded rect (rx 12) with a tint stroke.
  - Title 16px weight 800, subtitle 13px weight 600 muted, both centered.
  - **Wrap text by measured width** (canvas `measureText` with the page font), at the box width minus 28px.
  - `db`: add a curved cap line near the top. `actor`: a filled brand pill with white text.
  - `later`: dashed grey with a small "Later" tag above its top-right corner. Legend boxes get no tag. The tag's `rect.ltag` sits inside the box `g`, but its "Later" `<text class="ltagt">` is drawn in a layer after all boxes (outside the `g`), so the text-fit check only measures the box's own text.
  - Hover and focus thicken the stroke. A selected box gets a brand stroke and a pale fill.
- **Edges:**
  - orthogonal paths with an arrow marker;
  - use `pts` when present; otherwise route from the anchors (`fa`/`ta` sides, `fo`/`tof` offsets, `mx`/`my`) as an L or Z shape;
  - `dash` is grey dashed with a grey arrowhead.
- **Labels:** a white pill (24px tall, rx 12) with 12.5px bold text, at `lp` or the middle of the longest segment.
  - With `n`, add a small yellow circle holding the step number at the pill's left.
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
2. A product chip (`svc`) and the name (h2).
3. `sub`.
4. A **depth switch** with the same 4 levels; System shows the Technical text. It changes the page level too (same as the header control), so the map and the text never disagree.
5. The text for the current level.
6. Technical extras: `tables`, and `code` in a dark `<pre>` with a Copy button.
7. **Documentation links**: "Learn more" with ↗, opening in a new tab.
8. "Inside" chips for children, and "Related" chips for `links`. A chip click navigates.

Deep links:
- `location.hash` = node id.
- Opening the page at `#cognito` selects it and opens the drawer on diagram levels.
- Navigating updates the hash, and `hashchange` navigates.

## Tour ("Watch a request")

- Start: close the drawer, return to the system root on Overview, scroll the stage into view.
- The tour box floats fixed at the bottom center of the window (max 780px wide), and the body gets extra bottom padding while it is open.
- It shows:
  - "Step k of N", plus "Arrows 3, 4" on Technical;
  - the step text for the current level;
  - on Technical, an ordered list of `steps`, each prefixed with yellow arrow-number badges;
  - the optional callout card;
  - Prev, Play/Pause and Next buttons, and a progress bar of N segments.
- **Overview:** a dot moves along `path` between zone positions (ease-in-out, 700ms per segment). The last zone's tile is lit yellow; zones passed through get a lighter dashed highlight.
- **Diagrams:**
  - edges whose `tour` includes the step are lit: thicker, animated dash flow;
  - edges whose `back` includes the step are drawn reversed;
  - both end boxes of a lit edge get a lit style;
  - every other edge and label fades to 20% opacity.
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
- Focus rings are visible: a 3px outline, or a stroke on the SVG shape.
- Body text is 17px, and nothing is under 12px.
- Text contrast is at least 4.5:1.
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
- Tour box buttons: `[data-t="prev|play|next|close"]`. Header row: `.tourhead`.
- Level buttons: `header [data-level]` and `#panel [data-level]`. The active one has `aria-pressed="true"`.
- IDs: `#map #world #tourlayer #crumbs #panel #tourbox #tourbtn #dgexp #dg-svg #dg-png #dg-xml #dgstatus #glossary #glist #gsearch`.
- Glossary card: `#glist .gcard` with an `h3` term.
- `window.__AX = { setLevel, go, startTour, drawioXML }`, exposed for tests only.

## Quality bar

- No console errors.
- No text overflowing its box.
- No element covering another.
- Smooth level switches. Selected state kept across levels when the node exists there.
- The page works with no images (icon mode) without leaving empty holes.
