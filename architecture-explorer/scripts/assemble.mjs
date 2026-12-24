#!/usr/bin/env node
// Merges <OUT>/work/*.json into <OUT>/site/data.js (window.EXPLORER) and checks references.
// Usage: node assemble.mjs <OUT> [--allow-missing]
// Exit code 1 on errors (broken references, missing texts) unless --allow-missing.
import fs from 'node:fs';
import path from 'node:path';

const OUT = process.argv[2];
if (!OUT) { console.error('usage: node assemble.mjs <OUT> [--allow-missing]'); process.exit(2); }
const allowMissing = process.argv.includes('--allow-missing');
const W = p => path.join(OUT, 'work', p);
const read = (p, d) => { try { return JSON.parse(fs.readFileSync(W(p), 'utf8')); } catch (e) { if (d !== undefined) return d; throw new Error(`cannot read ${p}: ${e.message}`); } };
const errors = [], warns = [];

const model = read('model.json');
const intake = (() => { try { return fs.readFileSync(W('intake.md'), 'utf8'); } catch { return ''; } })();
const docsAll = read('docs.json', {});
const docs = Object.fromEntries(Object.entries(docsAll).filter(([, d]) => d && d.ok !== false && d.url).map(([k, d]) => [k, { t: d.t, url: d.url }]));
const terms = read('terms.json', []);
const tour = read('tour.json', []);
const diagrams = {};
for (const l of ['i', 't', 's']) diagrams[l] = read(`diagrams/${l}.json`, null);
const contentDir = W('content');
const content = fs.existsSync(contentDir) ? fs.readdirSync(contentDir).filter(f => f.endsWith('.json')).map(f => ({ f, ...JSON.parse(fs.readFileSync(path.join(contentDir, f), 'utf8')) })) : [];

// ---------- nodes ----------
const nodes = [];
const byId = {};
const put = n => { if (byId[n.id]) errors.push(`duplicate node id ${n.id}`); byId[n.id] = n; nodes.push(n); };
const norm = (n, extra) => ({
  id: n.id, name: n.name, sub: n.sub || '', svc: n.svc || n.name, tag: n.tag || '',
  img: n.img || n.id, docs: (n.docs || []).filter(k => docs[k] || (warns.push(`${n.id}: doc key "${k}" missing or not ok; dropped`), false)),
  links: n.links || [], lv: n.lv || {}, ...(n.code ? { code: n.code } : {}), ...(n.tables ? { tables: n.tables } : {}), ...extra
});
const sys = content.find(c => c.f === '_system.json');
const root = model.system.id;
put(norm(sys ? sys.zone || sys.node || sys : { id: root, name: model.system.name, tag: model.system.tagline, lv: {} }, { id: root, img: (sys && (sys.zone || sys.node || sys).img) || 'hero', root: true }));
// Components with no zone (delivery tooling, environments) live in _system.json and hang off the root.
for (const comp of (sys && sys.components) || []) put(norm(comp, { parent: root }));
for (const z of model.zones) {
  const c = content.find(x => x.zone && x.zone.id === z.id);
  if (!c) { errors.push(`no content file for zone ${z.id}`); continue; }
  put(norm({ name: z.name, sub: z.sub, ...c.zone, id: z.id }, { parent: root, zone: true, cell: z.cell }));
  for (const comp of c.components || []) put(norm(comp, { parent: z.id }));
}
for (const comp of model.components) if (!byId[comp.id]) errors.push(`component ${comp.id} has no text in content/${comp.zone ? comp.zone : '_system'}.json`);
for (const n of nodes) {
  for (const k of ['b', 'i', 't']) if (!n.lv[k] || !String(n.lv[k]).trim()) errors.push(`${n.id}: missing text for level ${k}`);
  if (!n.tag && !n.root) warns.push(`${n.id}: missing tag (glossary line)`);
  n.links = n.links.filter(l => byId[l] || (warns.push(`${n.id}: link to unknown node ${l}; dropped`), false));
}

// ---------- diagrams ----------
const used = new Set();
for (const [l, g] of Object.entries(diagrams)) {
  if (!g) { errors.push(`missing diagrams/${l}.json`); continue; }
  for (const x of [...(g.groups || []), ...(g.boxes || [])]) {
    if (x.node && !byId[x.node]) errors.push(`diagram ${l}: ${x.id} points at unknown node ${x.node}`);
    if (x.node) used.add(x.node);
  }
}
for (const c of model.components) if (!used.has(c.id)) warns.push(`component ${c.id} is not on any diagram`);
const flow = (model.flows || [])[0];
if (flow && diagrams.t) {
  const nums = {};
  diagrams.t.edges.forEach(e => { if (e.n) nums[e.n] = (nums[e.n] || 0) + 1; });
  flow.steps.forEach(s => { if (!nums[s.n]) warns.push(`flow step ${s.n} (${s.from}→${s.to}) has no numbered edge at the Technical level`); else if (nums[s.n] > 1) warns.push(`flow step ${s.n} is on ${nums[s.n]} Technical edges`); });
}

// ---------- tour ----------
const zoneIds = new Set(model.zones.map(z => z.id));
tour.forEach((st, k) => {
  (st.path || []).forEach(z => { if (!zoneIds.has(z)) errors.push(`tour step ${k}: path has unknown zone ${z}`); });
  if (st.focus && !byId[st.focus]) errors.push(`tour step ${k}: focus ${st.focus} is not a node`);
  for (const l of ['b', 'i', 't']) if (!st.lv || !st.lv[l]) errors.push(`tour step ${k}: missing text for level ${l}`);
  for (const l of ['i', 't']) if (diagrams[l] && !diagrams[l].edges.some(e => (e.tour || []).includes(k))) warns.push(`tour step ${k}: no edge is lit at level ${l}`);
});
if (flow && tour.length) {
  const cited = new Set(tour.flatMap(st => (st.lv?.t?.steps || []).flatMap(s => s.n || [])));
  flow.steps.forEach(s => { if (!cited.has(s.n)) warns.push(`tour never explains flow step ${s.n}`); });
}

// ---------- terms ----------
const cleanTerms = terms.filter(t => {
  if (t.node && !byId[t.node]) { warns.push(`term "${t.term}": unknown node ${t.node}; dropped node`); t.node = root; }
  t.docs = (t.docs || []).filter(k => docs[k]);
  return t.term && t.def;
});

// ---------- images ----------
const imgDir = path.join(OUT, 'site', 'img');
const imgFiles = fs.existsSync(imgDir) ? fs.readdirSync(imgDir) : [];
const mode = imgFiles.some(f => f.endsWith('.webp')) ? 'webp' : imgFiles.some(f => f.endsWith('.svg')) ? 'svg' : 'none';
if (mode !== 'none') for (const n of nodes) if (!imgFiles.includes(`${n.img}.${mode}`)) warns.push(`image missing for ${n.id}: img/${n.img}.${mode}`);

// ---------- meta ----------
const pick = (label, d) => { const m = intake.match(new RegExp(`^\\s*[-*]?\\s*${label}\\s*:\\s*(.+)$`, 'mi')); return m ? m[1].trim() : d; };
const meta = {
  title: pick('Title', `${model.system.name} architecture explorer`),
  intro: pick('Intro', model.system.tagline || ''),
  draft: pick('Draft label', 'Draft for team review'),
  footer: pick('Footer', 'Draft for team review. Facts come from the sources below.'),
  sources: (model.sources || []).map(String),
  generated: new Date().toISOString().slice(0, 10)
};

const data = { meta, root, nodes, zones: model.zones.map(z => ({ id: z.id, cell: z.cell })), roads: model.roads || [], docs, terms: cleanTerms, tour, diagrams, images: { mode } };
fs.mkdirSync(path.join(OUT, 'site'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'site', 'data.js'), `// Generated by architecture-explorer/scripts/assemble.mjs. Do not edit by hand.\nwindow.EXPLORER = ${JSON.stringify(data, null, 1)};\n`);

for (const w of warns) console.log('WARN  ' + w);
for (const e of errors) console.log('ERROR ' + e);
console.log(`\ndata.js: ${nodes.length} nodes (${model.zones.length} zones), ${Object.keys(docs).length} docs, ${cleanTerms.length} terms, ${tour.length} tour steps, images: ${mode} → ${errors.length} errors, ${warns.length} warnings`);
process.exit(errors.length && !allowMissing ? 1 : 0);
