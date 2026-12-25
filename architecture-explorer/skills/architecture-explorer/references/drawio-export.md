# System diagram exports (draw.io, PNG, XML)

These rules came from fixing real bugs. Follow them exactly. The reference code below is known to work; adapt the names, but keep the logic.

## Colors

An export is a static file.
An export always uses the light values, in both page themes.
The export colors are the Neutral light values from `themes.md`.

## Why `.drawio.svg`

The claude.ai downloads capability only saves allow-listed extensions, and `.drawio` is not on the list. A `.drawio.svg` file works everywhere:
- It is a normal SVG picture, so browsers and image viewers show it.
- It carries the diagram as mxfile XML in the root `<svg content="…">` attribute, so draw.io (app.diagrams.net and the desktop app) opens it as an editable diagram.

## draw.io XML

One `<mxCell>` per group, box and edge, using the same coordinates as the page.

```js
const xa = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/\n/g,'&#10;');
function drawioXML(g, name) {
  const rects = {}; [...g.groups, ...g.boxes].forEach(x => { rects[x.id] = x; });
  const cid = id => 'ax-' + id;
  const cells = ['<mxCell id="0"/>', '<mxCell id="1" parent="0"/>'];
  const lab = (t, s) => `<b>${esc(t)}</b>${s ? `<br><span style="font-weight:normal;font-size:12px;color:#4F4F4F">${esc(s)}</span>` : ''}`;
  g.groups.forEach(x => {
    const look = x.kind === 'acct' ? 'dashed=1;dashPattern=10 6;strokeColor=#757575;strokeWidth=2;fillColor=none;'
      : x.kind === 'tbd' ? 'dashed=1;strokeColor=#50506C;fillColor=#E0E0E8;' : 'strokeColor=#C4C4C4;fillColor=none;';
    cells.push(`<mxCell id="${cid(x.id)}" value="${xa(lab(x.t, x.s))}" style="rounded=1;arcSize=4;html=1;whiteSpace=wrap;verticalAlign=top;${x.end ? 'align=right;spacingRight=14' : 'align=left;spacingLeft=14'};spacingTop=4;fontSize=15;fontColor=#1B1B1B;${look}" vertex="1" parent="1"><mxGeometry x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" as="geometry"/></mxCell>`);
  });
  g.boxes.forEach(b => {
    let st = 'rounded=1;arcSize=12;html=1;whiteSpace=wrap;fontSize=14;fontColor=#1B1B1B;fillColor=#F5F5F5;strokeColor=#757575;';
    if (b.kind === 'db') st = 'shape=cylinder3;boundedLbl=1;backgroundOutline=1;size=8;html=1;whiteSpace=wrap;fontSize=14;fontColor=#1B1B1B;fillColor=#F5F5F5;strokeColor=#757575;';
    if (b.kind === 'actor') st = 'rounded=1;arcSize=50;html=1;whiteSpace=wrap;fontSize=14;fontColor=#E9E9E9;fillColor=#1B1B1B;strokeColor=none;';
    if (b.later) st += 'dashed=1;strokeColor=#50506C;fillColor=#E0E0E8;fontColor=#50506C;';
    const t = b.t + (b.later && !b.legend ? ' (later)' : '');
    cells.push(`<mxCell id="${cid(b.id)}" value="${xa(b.kind === 'actor' ? `<b>${esc(t)}</b>` : lab(t, b.s))}" style="${st}" vertex="1" parent="1"><mxGeometry x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" as="geometry"/></mxCell>`);
  });
  g.edges.forEach((e, k) => {
    const pts = routeEdge(e, rects);            // the same router the page uses
    if (!pts || pts.length < 2) return;
    const p0 = pts[0], pn = pts[pts.length - 1];
    let st = `html=1;rounded=0;endArrow=block;endFill=1;endSize=7;fontSize=12;fontColor=#1B1B1B;labelBackgroundColor=#F5F5F5;strokeColor=${e.dash ? '#757575;dashed=1' : '#1B1B1B'};strokeWidth=1;`;
    let ends = '';
    const near = (r, p) => r && p[0] >= r.x - 1 && p[0] <= r.x + r.w + 1 && p[1] >= r.y - 1 && p[1] <= r.y + r.h + 1;
    const a = rects[e.f], b = rects[e.to];
    // Pin both ends to the exact spot the page uses, or draw.io re-routes them.
    if (near(a, p0)) { ends += ` source="${cid(e.f)}"`; st += `exitX=${((p0[0]-a.x)/a.w).toFixed(4)};exitY=${((p0[1]-a.y)/a.h).toFixed(4)};exitDx=0;exitDy=0;`; }
    if (near(b, pn)) { ends += ` target="${cid(e.to)}"`; st += `entryX=${((pn[0]-b.x)/b.w).toFixed(4)};entryY=${((pn[1]-b.y)/b.h).toFixed(4)};entryDx=0;entryDy=0;`; }
    const label = e.l || '';
    const mid = pts.slice(1, -1).map(p => `<mxPoint x="${p[0]}" y="${p[1]}"/>`).join('');
    // draw.io puts a label halfway along the path; an offset moves it to where the page draws it.
    let off = '';
    if (label && e.lp) {
      const segs = pts.slice(1).map((p, i) => Math.hypot(p[0]-pts[i][0], p[1]-pts[i][1]));
      let half = segs.reduce((x, y) => x + y, 0) / 2, m = pts[0];
      for (let i = 0; i < segs.length; i++) {
        if (half <= segs[i] || i === segs.length - 1) { const r = segs[i] ? Math.min(1, half / segs[i]) : 0; m = [pts[i][0]+(pts[i+1][0]-pts[i][0])*r, pts[i][1]+(pts[i+1][1]-pts[i][1])*r]; break; }
        half -= segs[i];
      }
      off = `<mxPoint x="${(e.lp[0]-m[0]).toFixed(1)}" y="${(e.lp[1]-m[1]).toFixed(1)}" as="offset"/>`;
    }
    cells.push(`<mxCell id="ax-e${k}" value="${xa(esc(label))}" style="${st}" edge="1" parent="1"${ends}><mxGeometry relative="1" as="geometry"><mxPoint x="${p0[0]}" y="${p0[1]}" as="sourcePoint"/><mxPoint x="${pn[0]}" y="${pn[1]}" as="targetPoint"/>${mid ? `<Array as="points">${mid}</Array>` : ''}${off}</mxGeometry></mxCell>`);
  });
  return `<mxfile host="Architecture explorer"><diagram id="${name}" name="System"><mxGraphModel dx="${g.w}" dy="${g.h}" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="0" background="#E9E9E9" pageScale="1" pageWidth="${g.w}" pageHeight="${g.h}" math="0" shadow="0"><root>${cells.join('')}</root></mxGraphModel></diagram></mxfile>`;
}
```

## Standalone SVG

- Render the System diagram in "fixed" mode: no selection, lit or faded classes, click targets or `tabindex`.
- Fonts: other machines may lack the page font. Measure and draw in `Arial, Helvetica, sans-serif`:
  - set the measuring font to Arial before rendering, and restore it in a `finally`;
  - append `svg,text{font-family:Arial,Helvetica,sans-serif!important}` to the copied CSS.
- Copy the page's `<style>` text into `<style><![CDATA[…]]></style>`, with any `]]>` removed.
- Append a `:root{…}` rule with the light values after the copied CSS. It overrides the dark media query.
- Fill the background rect with the light `--bg` value, `#E9E9E9`.
- **Crop the empty top band** kept for the view label: `top = min(y of groups and boxes) − 20`. Then set `viewBox="0 top w (h − top)"`, the width and height, and a background rect.
- Add the XML: `<svg xmlns="http://www.w3.org/2000/svg" … content="${xa(xml)}">`.

## PNG

Use `new Image()` with `src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgWithoutContent)`. Draw it on a canvas at 2× and `canvas.toBlob(…, 'image/png')`.

## Saving

```js
let DL = null;
(async () => { try { DL = await window.claude?.use?.('downloads'); } catch { DL = null; } syncExports(); })();
async function saveFile(filename, data) {
  if (DL) { try { await DL.save({ filename, data }); return status('Saved'); } catch (e) { if (e?.code === 'declined') return; } }
  try {   // outside claude.ai
    const blob = data instanceof Blob ? data : new Blob([data], { type: 'image/svg+xml' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: filename });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    status('Downloaded');
  } catch { status('Could not save the file. Use Copy draw.io XML instead.'); }
}
```

In a claude.ai artifact the downloads capability must be declared before publishing (see `publishing.md`). Copy XML always works.

## Verify

The verifier:
1. Parses the XML (`xml.dom.minidom` or DOMParser), counts cells and edges, and checks that each edge's `source` and `target` exist.
2. Optional network step: opens the `.drawio.svg` with the diagrams.net viewer in headless Chrome. Write the test page under `<OUT>/work/checks/`, never under `<OUT>/site/`:
   - write an HTML page with `<div class="mxgraph" data-mxgraph='{"xml": …}'>` and `<script src="https://viewer.diagrams.net/js/viewer-static.min.js">`;
   - screenshot it and compare with the page's System view: same boxes, labels near their arrows, right-aligned titles where `end` is set.
3. Checks that the PNG is about 2× the diagram size and not blank.
