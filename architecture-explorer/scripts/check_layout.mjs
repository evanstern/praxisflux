#!/usr/bin/env node
// Static layout check for one diagram file (work/diagrams/<level>.json).
// Usage: node check_layout.mjs <diagram.json> [--json <report.json>]
// Exit code 1 when there are errors. Text widths are estimates; the browser check
// (shoot.mjs) measures the real rendering.
import fs from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('usage: node check_layout.mjs <diagram.json> [--json out.json]'); process.exit(2); }
const jsonOut = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null;
const g = JSON.parse(fs.readFileSync(file, 'utf8'));
const groups = g.groups || [], boxes = g.boxes || [], edges = g.edges || [];
const issues = [];
const add = (sev, code, msg, ids = []) => issues.push({ sev, code, msg, ids });

// ---------- geometry helpers ----------
const R = (x, y, w, h) => ({ x, y, w, h });
const inter = (a, b) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
};
const inside = (a, b, m = 0) => a.x >= b.x - m && a.y >= b.y - m && a.x + a.w <= b.x + b.w + m && a.y + a.h <= b.y + b.h + m;
const shrink = (r, d) => R(r.x + d, r.y + d, r.w - 2 * d, r.h - 2 * d);
const textW = (s, px, bold) => String(s || '').length * px * (bold ? 0.53 : 0.48);
function wrap(s, px, bold, maxW) {
  const out = []; let cur = '';
  for (const w of String(s || '').split(' ')) {
    const next = cur ? cur + ' ' + w : w;
    if (cur && textW(next, px, bold) > maxW) { out.push(cur); cur = w; } else cur = next;
  }
  if (cur) out.push(cur);
  return out;
}
const rects = {};
[...groups, ...boxes].forEach(r => { if (rects[r.id]) add('error', 'dup-id', `duplicate id ${r.id}`, [r.id]); rects[r.id] = r; });

function anchor(r, side, off = 0) {
  if (side === 'r') return [r.x + r.w, r.y + r.h / 2 + off];
  if (side === 'l') return [r.x, r.y + r.h / 2 + off];
  if (side === 't') return [r.x + r.w / 2 + off, r.y];
  return [r.x + r.w / 2 + off, r.y + r.h];
}
function routeEdge(e) {
  if (e.pts) return e.pts;
  const a = rects[e.f], b = rects[e.to];
  if (!a || !b) return null;
  const p1 = anchor(a, e.fa, e.fo || 0), p2 = anchor(b, e.ta, e.tof || 0);
  const h1 = e.fa === 'l' || e.fa === 'r', h2 = e.ta === 'l' || e.ta === 'r';
  if (h1 && h2) { if (Math.abs(p1[1] - p2[1]) < 1) return [p1, p2]; const mx = e.mx ?? (p1[0] + p2[0]) / 2; return [p1, [mx, p1[1]], [mx, p2[1]], p2]; }
  if (!h1 && !h2) { if (Math.abs(p1[0] - p2[0]) < 1) return [p1, p2]; const my = e.my ?? (p1[1] + p2[1]) / 2; return [p1, [p1[0], my], [p2[0], my], p2]; }
  return h1 ? [p1, [p2[0], p1[1]], p2] : [p1, [p1[0], p2[1]], p2];
}
function midOfLongest(pts) {
  let best = 0, at = pts[0];
  for (let k = 0; k < pts.length - 1; k++) {
    const a = pts[k], b = pts[k + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d > best) { best = d; at = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  }
  return at;
}
const segRect = (a, b, pad = 0) => R(Math.min(a[0], b[0]) - pad, Math.min(a[1], b[1]) - pad, Math.abs(b[0] - a[0]) + 2 * pad, Math.abs(b[1] - a[1]) + 2 * pad);
function segHitsRect(a, b, r) { // axis-aligned segment vs rect interior
  const s = segRect(a, b);
  return s.x < r.x + r.w && s.x + s.w > r.x && s.y < r.y + r.h && s.y + s.h > r.y;
}
const onBorder = (p, r, tol = 2.5) => {
  const inX = p[0] >= r.x - tol && p[0] <= r.x + r.w + tol, inY = p[1] >= r.y - tol && p[1] <= r.y + r.h + tol;
  const nearV = Math.abs(p[0] - r.x) <= tol || Math.abs(p[0] - r.x - r.w) <= tol;
  const nearH = Math.abs(p[1] - r.y) <= tol || Math.abs(p[1] - r.y - r.h) <= tol;
  return inX && inY && (nearV || nearH);
};
const distToPath = (p, pts) => {
  let best = Infinity;
  for (let k = 0; k < pts.length - 1; k++) {
    const [a, b] = [pts[k], pts[k + 1]];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1)));
    best = Math.min(best, Math.hypot(p[0] - (a[0] + t * (b[0] - a[0])), p[1] - (a[1] + t * (b[1] - a[1]))));
  }
  return best;
};

// ---------- derived shapes ----------
const tagRect = b => (b.later && !b.legend ? R(b.x + b.w - 62, b.y - 11, 56, 21) : null);
const boxShape = b => { const t = tagRect(b); return t ? [R(b.x, b.y, b.w, b.h), t] : [R(b.x, b.y, b.w, b.h)]; };
const titleRects = gr => {
  const out = [];
  const tw = textW(gr.t, 17, true), sw = gr.s ? textW(gr.s, 13, false) : 0;
  const tx = gr.end ? gr.x + gr.w - 18 - tw : gr.x + 18, sx = gr.end ? gr.x + gr.w - 18 - sw : gr.x + 18;
  out.push(R(tx - 4, gr.y + 12, tw + 8, 22));
  if (gr.s) out.push(R(sx - 4, gr.y + 36, sw + 8, 17));
  return out;
};
const headerZone = gr => R(gr.x, gr.y, gr.w, gr.s ? 58 : 40);

// ---------- checks ----------
if (!g.w || !g.h) add('error', 'canvas', 'diagram needs numeric w and h');
const canvas = R(0, 0, g.w, g.h);
[...groups, ...boxes].forEach(r => {
  if (!(r.w > 0 && r.h > 0)) add('error', 'size', `${r.id} has no positive size`, [r.id]);
  if (!inside(R(r.x, r.y, r.w, r.h), canvas)) add('error', 'out-of-canvas', `${r.id} is outside the canvas (${g.w}x${g.h})`, [r.id]);
});
const offGrid = [...groups, ...boxes].filter(r => [r.x, r.y, r.w, r.h].some(v => v % 5)).map(r => r.id);
if (offGrid.length) add('warn', 'grid', `${offGrid.length} elements have coordinates that are not multiples of 5: ${offGrid.slice(0, 8).join(', ')}${offGrid.length > 8 ? ', …' : ''}`, offGrid);
// The page floats a view label over the top-left corner (about 420 x 70).
const pill = R(0, 0, 420, 70);
[...groups, ...boxes].forEach(r => { if (inter(R(r.x, r.y, r.w, r.h), pill)) add('error', 'top-left-band', `${r.id} sits under the floating view label (keep x<420, y<70 empty)`, [r.id]); });

// groups: nest or stay apart
for (let i = 0; i < groups.length; i++) for (let j = i + 1; j < groups.length; j++) {
  const a = groups[i], b = groups[j];
  if (inter(a, b) && !inside(a, b) && !inside(b, a)) add('error', 'group-overlap', `groups ${a.id} and ${b.id} partly overlap`, [a.id, b.id]);
}
// group title text fits
groups.forEach(gr => {
  if (textW(gr.t, 17, true) > gr.w - 36) add('warn', 'group-title-long', `title of ${gr.id} may not fit (${gr.t})`, [gr.id]);
  if (gr.s && textW(gr.s, 13, false) > gr.w - 36) add('warn', 'group-sub-long', `subtitle of ${gr.id} may not fit (${gr.s})`, [gr.id]);
});
// boxes
const contentBoxes = boxes;
for (let i = 0; i < contentBoxes.length; i++) for (let j = i + 1; j < contentBoxes.length; j++) {
  const a = contentBoxes[i], b = contentBoxes[j];
  const A = boxShape(a), B = boxShape(b);
  if (A.some(x => B.some(y => inter(x, y)))) add('error', 'box-overlap', `boxes ${a.id} and ${b.id} overlap (including any Later tag)`, [a.id, b.id]);
  else if (inter(R(a.x - 8, a.y - 8, a.w + 16, a.h + 16), b)) add('warn', 'box-tight', `boxes ${a.id} and ${b.id} are closer than 8px`, [a.id, b.id]);
}
boxes.forEach(b => {
  const br = R(b.x, b.y, b.w, b.h);
  groups.forEach(gr => {
    if (!inter(br, gr)) return;
    if (!inside(br, gr)) { add('error', 'box-straddles-group', `box ${b.id} crosses the border of group ${gr.id}`, [b.id, gr.id]); return; }
    if (boxShape(b).some(s => titleRects(gr).some(t => inter(s, t)))) add('error', 'box-on-title', `box ${b.id} covers the title of group ${gr.id}`, [b.id, gr.id]);
    else if (boxShape(b).some(s => inter(s, headerZone(gr)))) add('warn', 'box-in-header', `box ${b.id} sits in the header band of group ${gr.id}`, [b.id, gr.id]);
    if (b.x - gr.x < 14 || gr.x + gr.w - b.x - b.w < 14 || gr.y + gr.h - b.y - b.h < 14) add('warn', 'box-near-group-edge', `box ${b.id} is less than 14px from the edge of ${gr.id}`, [b.id, gr.id]);
  });
  // text fit
  const pad = 14, capH = b.kind === 'db' ? 10 : 0;
  const t1 = wrap(b.t, 16, true, b.w - pad * 2), t2 = b.s ? wrap(b.s, 13, false, b.w - pad * 2) : [];
  const block = t1.length * 19 + (t2.length ? 6 + t2.length * 16.5 : 0);
  if (capH + block + 6 > b.h) add('error', 'text-overflow', `text of ${b.id} needs about ${Math.ceil(capH + block + 6)}px but the box is ${b.h}px tall (title ${t1.length} lines, subtitle ${t2.length}); make it taller or wider, or shorten the text`, [b.id]);
  else if (capH + block + 18 > b.h) add('warn', 'text-tight', `text of ${b.id} leaves under 12px of padding (estimate; check the screenshot)`, [b.id]);
  if (t1.length > 2) add('warn', 'title-lines', `title of ${b.id} wraps to ${t1.length} lines`, [b.id]);
  if (b.node === undefined && !b.legend) add('warn', 'no-node', `box ${b.id} has no node, so it is not clickable`, [b.id]);
});

// edges
const labels = [];
const segs = [];
edges.forEach((e, k) => {
  const name = e.f && e.to ? `${e.f}→${e.to}` : `edge#${k}`;
  if (e.f && !rects[e.f]) add('error', 'edge-ref', `${name}: unknown source ${e.f}`);
  if (e.to && !rects[e.to]) add('error', 'edge-ref', `${name}: unknown target ${e.to}`);
  if (!e.pts && !(e.fa && e.ta)) { if (!e.legend) add('error', 'edge-route', `${name}: needs pts or both fa and ta`); return; }
  const pts = routeEdge(e);
  if (!pts || pts.length < 2) { add('error', 'edge-route', `${name}: could not route`); return; }
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    if (Math.abs(a[0] - b[0]) > 0.5 && Math.abs(a[1] - b[1]) > 0.5) add('error', 'diagonal', `${name}: segment ${i} is diagonal`, [e.f, e.to]);
    if (!inside(segRect(a, b), canvas)) add('error', 'edge-out', `${name}: segment ${i} leaves the canvas`, [e.f, e.to]);
  }
  const a = rects[e.f], b = rects[e.to];
  if (e.pts && a && !onBorder(pts[0], a) && !inside(R(pts[0][0], pts[0][1], 0, 0), a)) add('warn', 'edge-start', `${name}: first point is not on ${e.f}'s border (fine for a branch off another edge)`, [e.f]);
  if (e.pts && b && !onBorder(pts.at(-1), b)) add('error', 'edge-end', `${name}: last point is not on ${e.to}'s border`, [e.to]);
  // crossing boxes
  boxes.forEach(bx => {
    if (bx.id === e.f || bx.id === e.to || bx.legend) return;
    const r = shrink(R(bx.x, bx.y, bx.w, bx.h), 2);
    for (let i = 0; i < pts.length - 1; i++) if (segHitsRect(pts[i], pts[i + 1], r)) { add('error', 'edge-through-box', `${name}: passes through box ${bx.id}`, [bx.id, e.f, e.to]); break; }
    const tg = tagRect(bx);
    if (tg) for (let i = 0; i < pts.length - 1; i++) if (segHitsRect(pts[i], pts[i + 1], tg)) { add('warn', 'edge-through-tag', `${name}: crosses the Later tag of ${bx.id}`, [bx.id]); break; }
  });
  groups.forEach(gr => {
    if (gr.id === e.f || gr.id === e.to) return;
    titleRects(gr).forEach(t => { for (let i = 0; i < pts.length - 1; i++) if (segHitsRect(pts[i], pts[i + 1], t)) { add('warn', 'edge-through-title', `${name}: crosses the title text of group ${gr.id}`, [gr.id]); break; } });
  });
  for (let i = 0; i < pts.length - 1; i++) segs.push({ k, name, a: pts[i], b: pts[i + 1] });
  if (e.l || e.n) {
    const lw = (e.n ? 28 : 0) + (e.l ? textW(e.l, 12.5, true) + 14 : 4);
    const [lx, ly] = e.lp || midOfLongest(pts);
    const lr = R(lx - lw / 2, ly - 12, lw, 24);
    labels.push({ k, name, r: lr });
    if (!inside(lr, canvas)) add('error', 'label-out', `${name}: label "${e.l || e.n}" leaves the canvas`);
    if (e.lp && distToPath([lx, ly], pts) > 16) add('warn', 'label-far', `${name}: label "${e.l}" is ${Math.round(distToPath([lx, ly], pts))}px from its arrow`);
  }
});
// labels vs boxes, titles, other labels
labels.forEach((L, i) => {
  const own = [edges[L.k].f, edges[L.k].to];
  boxes.forEach(bx => {
    if (!boxShape(bx).some(s => inter(L.r, s) > 4)) return;
    if (own.includes(bx.id)) add('warn', 'label-touches-end', `${L.name}: label touches its own end box ${bx.id}; move it onto the open part of the arrow`, [bx.id]);
    else add('error', 'label-on-box', `${L.name}: label covers box ${bx.id}`, [bx.id]);
  });
  groups.forEach(gr => { if (titleRects(gr).some(t => inter(L.r, t) > 4)) add('error', 'label-on-title', `${L.name}: label covers the title of group ${gr.id}`, [gr.id]); });
  for (let j = i + 1; j < labels.length; j++) if (inter(L.r, labels[j].r) > 2) add('error', 'label-overlap', `labels of ${L.name} and ${labels[j].name} overlap`);
  segs.forEach(s => { if (s.k !== L.k && segHitsRect(s.a, s.b, shrink(L.r, 3))) add('warn', 'edge-under-label', `${s.name} runs under the label of ${L.name}`); });
});
// collinear overlapping segments of different edges
for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
  const s = segs[i], t = segs[j];
  if (s.k === t.k) continue;
  const sv = Math.abs(s.a[0] - s.b[0]) < 0.5, tv = Math.abs(t.a[0] - t.b[0]) < 0.5;
  if (sv !== tv) continue;
  if (sv && Math.abs(s.a[0] - t.a[0]) < 6) {
    const o = Math.min(Math.max(s.a[1], s.b[1]), Math.max(t.a[1], t.b[1])) - Math.max(Math.min(s.a[1], s.b[1]), Math.min(t.a[1], t.b[1]));
    if (o > 10) add('warn', 'parallel', `${s.name} and ${t.name} run on top of each other for ${Math.round(o)}px (x≈${s.a[0]})`);
  } else if (!sv && Math.abs(s.a[1] - t.a[1]) < 6) {
    const o = Math.min(Math.max(s.a[0], s.b[0]), Math.max(t.a[0], t.b[0])) - Math.max(Math.min(s.a[0], s.b[0]), Math.min(t.a[0], t.b[0]));
    if (o > 10) add('warn', 'parallel', `${s.name} and ${t.name} run on top of each other for ${Math.round(o)}px (y≈${s.a[1]})`);
  }
}

// ---------- report ----------
const errs = issues.filter(x => x.sev === 'error'), warns = issues.filter(x => x.sev === 'warn');
for (const x of [...errs, ...warns]) console.log(`${x.sev.toUpperCase().padEnd(5)} ${x.code.padEnd(20)} ${x.msg}`);
console.log(`\n${file}: ${groups.length} groups, ${boxes.length} boxes, ${edges.length} edges, ${labels.length} labels → ${errs.length} errors, ${warns.length} warnings`);
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ file, errors: errs.length, warnings: warns.length, issues }, null, 1));
process.exit(errs.length ? 1 : 0);
