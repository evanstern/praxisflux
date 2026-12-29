import fs from "node:fs";
const out = process.argv[2];
// emblem art: 24x24 space, stroke only unless noted. seg = ring segment that takes the accent (stage in the loop).
const M = [
 ["praxisflux","The suite. The loop that closes.","a4",[
  ["A","Closing loop arrow",`<path d="M19.5 12a7.5 7.5 0 1 1-3-6"/><path d="M17 2.5v4h-4"/>`],
  ["B","Two arrows in a cycle",`<path d="M5 10.5a7.2 7.2 0 0 1 13-2.5"/><path d="M18.5 4v4.5H14"/><path d="M19 13.5a7.2 7.2 0 0 1-13 2.5"/><path d="M5.5 20v-4.5H10"/>`]]],
 ["grounding-wiki","Notes pinned to the code.","a1",[
  ["A","Map pin",`<path d="M12 21.5s-6.5-6-6.5-11.5a6.5 6.5 0 0 1 13 0c0 5.500-6.5 11.5-6.5 11.5z"/><circle cx="12" cy="10" r="2.2"/>`],
  ["B","Page with a pin",`<path d="M5.500 3h9l4 4v14h-13z"/><path d="M14.5 3v4h4"/><path d="M9 12h6M9 16h6"/>`]]],
 ["research","Cited facts in a vault.","a1",[
  ["A","Magnifier",`<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500l5.500 5.500"/>`],
  ["B","Branching notes",`<path d="M7 6.500v11"/><path d="M7 14c0-4 10-2 10-6.500"/><circle cx="7" cy="4.500" r="2"/><circle cx="7" cy="19.500" r="2"/><circle cx="17" cy="5.500" r="2"/>`]]],
 ["reorient","Judge the research, choose a direction.","a2",[
  ["A","Compass needle",`<circle cx="12" cy="12" r="9"/><path d="M16 8l-2.500 5.500L8 16l2.500-5.500z"/>`],
  ["B","Turn arrow",`<path d="M7 20.500V9.500a5 5 0 0 1 10 0v5"/><path d="M13 11.500l4 4 4-4"/>`]]],
 ["spec-bridge","Specs drive the board.","a2",[
  ["A","Bridge",`<path d="M2.500 17c3.500-9 15.500-9 19 0"/><path d="M2.500 17h19"/><path d="M7.500 17v-5M12 17v-6.800M16.500 17v-5"/>`],
  ["B","Board columns",`<rect x="3.500" y="4" width="4.500" height="16" rx="1"/><rect x="9.750" y="4" width="4.500" height="10.500" rx="1"/><rect x="16" y="4" width="4.500" height="6" rx="1"/>`]]],
 ["pdlc","The lifecycle and its sweeps.","a2",[
  ["A","Endless loop",`<path d="M12 12c-2-3-3.800-4.500-6-4.500a4.500 4.500 0 0 0 0 9c2.200 0 4-1.500 6-4.500zm0 0c2 3 3.800 4.500 6 4.500a4.500 4.500 0 0 0 0-9c-2.200 0-4 1.500-6 4.500z"/>`],
  ["B","Lanes that merge",`<path d="M3.500 6h9M3.500 12h16M3.500 18h9"/><path d="M16 8l4 4-4 4"/>`]]],
 ["build","Implement a spec.","a3",[
  ["A","Hammer",`<path d="M13.500 3.500l7 7-3 3-7-7z"/><path d="M12 8.500l-8.500 8.500 3.500 3.500 8.500-8.500"/>`],
  ["B","Bricks",`<path d="M3 5.500h18v13H3z"/><path d="M3 12h18M9 5.500V12M15 12v6.500"/>`]]],
 ["team-review","A lead and a team review the code.","a4",[
  ["A","Three reviewers",`<circle cx="12" cy="8" r="3.200"/><path d="M5.500 20.500c0-3.600 2.900-6.500 6.500-6.500s6.500 2.900 6.500 6.500"/><circle cx="4" cy="10.500" r="1.800"/><circle cx="20" cy="10.500" r="1.800"/>`],
  ["B","Checked clipboard",`<path d="M6.500 5h11v16h-11z"/><path d="M9.500 3h5v3.500h-5z"/><path d="M9 13.500l2.200 2.200 4-4.500"/>`]]],
 ["educate","Socratic lessons with a gate.","a5",[
  ["A","Mortarboard",`<path d="M2 9.500l10-5 10 5-10 5z"/><path d="M6 12v4.500c2 2 10 2 12 0V12"/><path d="M22 9.500v5.500"/>`],
  ["B","Question bubble",`<path d="M3.500 4h17v12.500H10l-4 4v-4H3.500z"/><path d="M10 8.300a2.100 2.100 0 1 1 3.200 1.800c-.800.500-1.200.900-1.200 1.700"/><path d="M12 13.800v.200"/>`]]],
 ["explainer","Cited explainer pages.","a5",[
  ["A","Open book",`<path d="M12 6.500c-2.500-1.600-5.500-2-9-1.500v13c3.500-.500 6.500-.100 9 1.500 2.500-1.600 5.500-2 9-1.500V5c-3.500-.500-6.500-.100-9 1.500z"/><path d="M12 6.500v13"/>`],
  ["B","Lightbulb",`<path d="M12 3a6.200 6.200 0 0 0-3.600 11.200c.700.500 1.100 1.300 1.100 2.300h5c0-1 .400-1.800 1.100-2.300A6.200 6.200 0 0 0 12 3z"/><path d="M10 19.500h4M10.800 21.800h2.400"/>`]]],
 ["architecture-explorer","An interactive map of a system.","a5",[
  ["A","Drafting compass",`<circle cx="12" cy="5" r="2"/><path d="M11 6.800L5.500 21M13 6.800L18.500 21"/><path d="M7.500 15.500c3 1.600 6 1.600 9 0"/>`],
  ["B","Linked boxes",`<rect x="8.500" y="3" width="7" height="5.500" rx="1"/><rect x="2.500" y="15.500" width="7" height="5.500" rx="1"/><rect x="14.500" y="15.500" width="7" height="5.500" rx="1"/><path d="M12 8.500V12M6 15.500V12h12v3.500"/>`]]],
 ["codebase-to-course","A course that teaches the code.","a5",[
  ["A","Code with a play mark",`<path d="M7.500 7l-5 5 5 5M16.500 7l5 5-5 5"/><path d="M10.500 9v6l4.500-3z"/>`],
  ["B","Steps up",`<path d="M2.500 20.500h5v-5h5v-5h5v-5h4"/>`]]],
];
const arcs = [1,2,3,4,5].map(i=>`<circle class="arc a${i}" cx="16" cy="16" r="12" pathLength="100" transform="rotate(-90 16 16)"/>`).join("");
// treatments: full (ring 6, emblem 13u), thin (ring 3.5, emblem 17u), solo (emblem only 26u)
function mark(art, seg, size, treat="full", tone=""){
  const t = {full:[9.5,13/24,2], thin:[7.5,17/24,2.1], solo:[3,26/24,2.2]}[treat];
  const ring = treat==="solo" ? "" : `<g class="rg ${treat} ${tone}" data-seg="${seg}">${arcs}</g>`;
  return `<svg class="mk ${tone}" width="${size}" height="${size}" viewBox="0 0 32 32" role="img"><g class="seg-${seg}">${ring}</g><g class="em" transform="translate(${t[0]} ${t[0]}) scale(${t[1]})" stroke-width="${t[2]}">${art}</g></svg>`;
}
let rows = "";
for (const [name, what, seg, opts] of M){
  rows += `<section class="row"><header><h2>${name}</h2><p>${what}</p></header><div class="opts">`;
  for (const [k,label,art] of opts){
    rows += `<figure><div class="big">${mark(art,seg,96)}${mark(art,seg,96,"full","all")}</div>
    <div class="small"><span>${mark(art,seg,32)}<i>32</i></span><span>${mark(art,seg,24,"thin")}<i>24 thin</i></span><span>${mark(art,seg,16)}<i>16 full</i></span><span>${mark(art,seg,16,"thin")}<i>16 thin</i></span><span>${mark(art,seg,16,"solo")}<i>16 emblem</i></span></div>
    <figcaption><b>${name} ${k}</b> — ${label}</figcaption></figure>`;
  }
  rows += `</div></section>`;
}
const tokens = fs.readFileSync(process.argv[3],"utf8").match(/\/\* praxisflux:tokens:start \*\/[\s\S]*?\/\* praxisflux:tokens:end \*\//)[0];
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>praxis marks — round 1</title><style>
${tokens}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 var(--sans)}
main{max-width:1080px;margin:0 auto;padding:28px 20px 60px}
h1{font:600 30px/1.2 var(--serif);margin:0 0 6px} .lede{color:var(--muted);max-width:70ch;margin:0 0 8px}
.bar{display:flex;gap:10px;align-items:center;margin:14px 0 22px}
button{font:inherit;padding:6px 12px;border:1px solid var(--line-strong);border-radius:999px;background:var(--card);color:var(--ink);cursor:pointer}
.row{border-top:1px solid var(--line);padding:18px 0}
.row header{display:flex;gap:14px;align-items:baseline;flex-wrap:wrap}
h2{font:600 18px/1.2 var(--mono);margin:0} .row header p{margin:0;color:var(--muted)}
.opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-top:12px}
figure{margin:0;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px}
.big{display:flex;gap:22px;align-items:center}
.small{display:flex;gap:16px;align-items:flex-end;margin-top:14px;flex-wrap:wrap}
.small span{display:flex;flex-direction:column;align-items:center;gap:4px}
.small i{font:12px var(--mono);color:var(--muted);font-style:normal}
figcaption{margin-top:12px;font-size:14px}
.mk{display:block;flex:none}
.arc{fill:none;stroke:var(--ink);stroke-width:6;stroke-dasharray:16 84}
.thin .arc{stroke-width:3.5}
.a1{stroke-dashoffset:8}.a2{stroke-dashoffset:-12}.a3{stroke-dashoffset:-32}.a4{stroke-dashoffset:-52}.a5{stroke-dashoffset:-72}
.seg-a1 .a1,.seg-a2 .a2,.seg-a3 .a3,.seg-a4 .a4,.seg-a5 .a5{stroke:var(--accent)}
.rg.all .arc{stroke:var(--accent)}
.em{fill:none;stroke:var(--ink);stroke-linecap:round;stroke-linejoin:round}
.mk.all .em{stroke:var(--accent)}
.key{display:flex;gap:18px;flex-wrap:wrap;color:var(--muted);font-size:14px}
</style></head><body><main>
<h1>praxis marks — round 1</h1>
<p class="lede">Two candidate emblems for each mark, drawn as SVG inside the shipped five-segment ring. Pick A or B for each of the twelve marks.</p>
<p class="lede">Each card shows two colourings at 96px. Left: ink ring with one accent segment, the stage of the loop where the plugin works (ground, plan, build, gate, teach). Right: all accent, the look of ring-v8.</p>
<p class="lede">The small row shows 32px, then three treatments for small sizes: the full mark, a thinner ring with a larger emblem, and the emblem alone.</p>
<div class="bar"><button id="t">Switch light / dark</button></div>
${rows}
</main><script>document.getElementById('t').onclick=()=>{const r=document.documentElement;const d=r.dataset.theme==='dark'||(!r.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);r.dataset.theme=d?'light':'dark'}</script></body></html>`;
fs.writeFileSync(out, html.replace(/(\d)\.(\d)00\b/g,"$1.$2"));
