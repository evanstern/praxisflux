import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { checkSite } from "../architecture-explorer/gates/site.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const cli = join(repo, "architecture-explorer", "gates", "cli.mjs");
const fixture = join(repo, "test", "fixtures", "architecture-explorer", "site-clean");

function tree(t) {
  const out = mkdtempSync(join(tmpdir(), "ax-gate-"));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  cpSync(fixture, out, { recursive: true });
  // The scripts carry a .fixture suffix so `node --test` does not execute them as test files.
  for (const f of ["app.js", "data.js"]) renameSync(join(out, "site", `${f}.fixture`), join(out, "site", f));
  return out;
}
const snapshot = (dir) => readdirSync(dir, { recursive: true }).sort().map((f) => {
  const s = statSync(join(dir, f));
  return [f, s.mtimeMs, s.isFile() ? readFileSync(join(dir, f), "utf8") : null];
});
const run = (out) => spawnSync(process.execPath, [cli, out], { encoding: "utf8" });
const edit = (out, file, fn) => {
  const p = join(out, "site", file);
  writeFileSync(p, fn(readFileSync(p, "utf8")));
};

test("architecture-explorer site gate: a clean site passes, documentation links included", (t) => {
  const out = tree(t);
  assert.deepEqual(checkSite(out), []);
  assert.equal(run(out).status, 0);
});

test("architecture-explorer site gate: an external font link fails, and the gate never writes", (t) => {
  const out = tree(t);
  edit(out, "index.html", (s) => s.replace("</head>", '<link href="https://fonts.googleapis.com/css2?family=X" rel="stylesheet"></head>'));
  const before = snapshot(out);
  const r = run(out);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /site\/index\.html: loads an external resource .*fonts\.googleapis\.com/);
  assert.deepEqual(snapshot(out), before);
});

test("architecture-explorer site gate: external loads in JS and CSS fail", (t) => {
  for (const [file, code, host] of [
    ["app.js", "fetch('https://a.example.com/x');", "a.example.com"],
    ["app.js", "window.fetch('https://w.example.com/x');", "w.example.com"],
    ["app.js", "import('https://b.example.com/m.js');", "b.example.com"],
    ["app.js", "import x from 'https://c.example.com/m.js';", "c.example.com"],
    ["app.js", "img.src = 'https://d.example.com/p.png';", "d.example.com"],
    ["site.css", "@import 'https://e.example.com/a.css';", "e.example.com"],
    ["site.css", "body{background:url(//f.example.com/b.png)}", "f.example.com"],
  ]) {
    const out = tree(t);
    writeFileSync(join(out, "site", file), code);
    assert.ok(checkSite(out).some((p) => p.includes(host)), `${file}: ${code}`);
  }
});

test("architecture-explorer site gate: data.js with executable code is scanned", (t) => {
  const out = tree(t);
  edit(out, "data.js", (s) => `${s}fetch('https://g.example.com/x');\n`);
  assert.ok(checkSite(out).some((p) => p.includes("g.example.com")));
});

test("architecture-explorer site gate: a missing site is a problem", (t) => {
  const out = tree(t);
  rmSync(join(out, "site"), { recursive: true });
  assert.equal(checkSite(out).length, 1);
});

// A site with a dark theme and a theme toggle, as references/site-spec.md requires it.
function darkTree(t) {
  const out = tree(t);
  edit(out, "index.html", (s) => s
    .replace("</head>", `<style>:root{--bg:#E9E9E9;color-scheme:light}
@media (prefers-color-scheme: dark){:root{--bg:#1C1C1C;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#1C1C1C}:root[data-theme="light"]{--bg:#E9E9E9}
.ring .arc{fill:none;stroke:var(--ink)}</style></head>`)
    .replace("</body>", `<header><button id="themebtn">Theme</button></header>
<footer class="stamp-line"><svg class="ring ring--mark" viewBox="0 0 32 32" aria-hidden="true"><circle class="arc a1" cx="16" cy="16" r="12" pathLength="100"/></svg><span>Made with praxis</span></footer></body>`));
  edit(out, "app.js", (s) => `${s}
{
  const root = document.documentElement;
  try { const t = localStorage.getItem('ax-theme'); if (t) root.setAttribute('data-theme', t); } catch {}
  document.getElementById('themebtn').addEventListener('click', () => {
    const now = root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = now === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('ax-theme', next); } catch {}
  });
}
`);
  return out;
}

test("architecture-explorer site gate: a site with a dark theme and a toggle passes", (t) => {
  const out = darkTree(t);
  assert.match(readFileSync(join(out, "site", "index.html"), "utf8"), /prefers-color-scheme: dark/);
  assert.match(readFileSync(join(out, "site", "app.js"), "utf8"), /data-theme/);
  assert.deepEqual(checkSite(out), []);
  assert.equal(run(out).status, 0);
});

test("architecture-explorer site gate: a dark-theme site with an external host still fails", (t) => {
  const out = darkTree(t);
  edit(out, "index.html", (s) => s.replace("@media (prefers-color-scheme: dark){", "@media (prefers-color-scheme: dark){body{background:url(https://h.example.com/night.png)}"));
  const r = run(out);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /h\.example\.com/);
});
