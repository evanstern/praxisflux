#!/usr/bin/env node
// Browser checks for a built explorer. Usage: node shoot.mjs <OUT>/site <OUT>/work/checks [--text-only]
// Finds Playwright (project, global, or PLAYWRIGHT_MODULE), opens site/index.html from disk,
// screenshots every level (light and dark) and tour step, checks the theme toggle, measures overlaps in the rendered SVG, exercises the
// drawer, glossary and System exports, and writes JSON reports next to the screenshots.
// It also measures rendered text size at 1280px and 375px (text-floor.mjs); --text-only runs that measure alone.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { measureTextFloor } from './text-floor.mjs';

const textOnly = process.argv.includes('--text-only');
const [siteDir, outDir] = process.argv.slice(2).filter(a => a !== '--text-only');
if (!siteDir || !outDir) { console.error('usage: node shoot.mjs <site dir> <checks dir> [--text-only]'); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });

function loadPlaywright() {
  const tries = [];
  if (process.env.PLAYWRIGHT_MODULE) tries.push(process.env.PLAYWRIGHT_MODULE);
  const bases = [path.join(process.cwd(), 'package.json')];
  try { bases.push(path.join(execSync('npm root -g', { encoding: 'utf8' }).trim(), 'noop.json')); } catch {}
  for (const b of bases) for (const m of ['@playwright/test', 'playwright', 'playwright-core']) tries.push([b, m]);
  for (const t of tries) {
    try { return Array.isArray(t) ? createRequire(t[0])(t[1]) : createRequire(import.meta.url)(t); } catch {}
  }
  return null;
}
const pw = loadPlaywright();
if (!pw) {
  console.error('NO_PLAYWRIGHT: could not find playwright. Install it (npx -y playwright@latest install chromium) in a project, or set PLAYWRIGHT_MODULE to its path.');
  process.exit(3);
}
const { chromium } = pw;
async function launch() {
  try { return await chromium.launch(); } catch (e) {
    for (const p of [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean)) {
      if (fs.existsSync(p)) return chromium.launch({ executablePath: p });
    }
    throw e;
  }
}

const url = 'file://' + path.resolve(siteDir, 'index.html');
const report = { url, console: [], levels: {}, theme: {}, drawer: {}, tour: {}, exports: {}, glossary: {}, pageScroll: {} };
const shot = n => path.join(outDir, n);
const wait = ms => new Promise(r => setTimeout(r, ms));

// Runs inside the page: measures the rendered diagram.
function measure() {
  const D = window.EXPLORER, svg = document.getElementById('map');
  const bb = el => { const b = el.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
  const inter = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const boxes = [...svg.querySelectorAll('g.dbox')].map(g => ({ id: g.dataset.box, r: bb(g.querySelector('rect')), tag: g.querySelector('.ltag') ? bb(g.querySelector('.ltag')) : null, texts: [...g.querySelectorAll('text')].map(bb) }));
  const titles = [...svg.querySelectorAll('text.gt, text.gs')].map(t => ({ text: t.textContent, r: bb(t) }));
  const labels = [...svg.querySelectorAll('g.dlab')].map(g => ({ edge: +g.dataset.edge, text: g.textContent.trim(), r: bb(g.querySelector('rect')) }));
  const lv = document.querySelector('[data-level][aria-pressed="true"]')?.dataset.level;
  const edges = (D.diagrams[lv] || {}).edges || [];
  const out = [];
  const shapes = b => [b.r, b.tag].filter(Boolean);
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    b.texts.forEach(t => { if (t.x < b.r.x - 1 || t.x + t.w > b.r.x + b.r.w + 1 || t.y < b.r.y - 1 || t.y + t.h > b.r.y + b.r.h + 1) out.push({ sev: 'error', code: 'text-outside-box', ids: [b.id] }); });
    for (let j = i + 1; j < boxes.length; j++) if (shapes(b).some(s => shapes(boxes[j]).some(t => inter(s, t) > 2))) out.push({ sev: 'error', code: 'box-overlap', ids: [b.id, boxes[j].id] });
    titles.forEach(t => { if (shapes(b).some(s => inter(s, t.r) > 2)) out.push({ sev: 'error', code: 'box-on-group-title', ids: [b.id], text: t.text }); });
  }
  labels.forEach((l, i) => {
    const e = edges[l.edge] || {};
    boxes.forEach(b => { if (shapes(b).some(s => inter(s, l.r) > 4)) out.push({ sev: [e.f, e.to].includes(b.id) ? 'warn' : 'error', code: 'label-on-box', ids: [b.id], text: l.text }); });
    titles.forEach(t => { if (inter(l.r, t.r) > 4) out.push({ sev: 'error', code: 'label-on-group-title', text: l.text, title: t.text }); });
    for (let j = i + 1; j < labels.length; j++) if (inter(l.r, labels[j].r) > 2) out.push({ sev: 'error', code: 'label-overlap', text: [l.text, labels[j].text] });
  });
  const stage = document.querySelector('.stage');
  return { level: lv, boxes: boxes.length, labels: labels.length, issues: out, stageScrollX: stage.scrollWidth > stage.clientWidth + 1 };
}

const browser = await launch();
try {
  report.textFloor = await measureTextFloor(browser, url);
  fs.writeFileSync(shot('text-floor.json'), JSON.stringify(report.textFloor, null, 1));
  for (const [view, r] of Object.entries(report.textFloor.views)) console.log(`text under 12px  ${view}: ${r.under} of ${r.texts} (smallest ${r.min}px)`);
  for (const f of report.textFloor.failures) console.log(`TEXT FLOOR FAIL ${f}`);
  for (const [w, h] of textOnly ? [] : [[1440, 900], [1920, 1080]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: 'light' });
    await ctx.addInitScript(() => {
      window.__saved = [];
      window.claude = { use: async n => n === 'downloads' ? { save: async ({ filename, data }) => {
        let s = data;
        if (data instanceof Blob) s = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(data); });
        window.__saved.push({ filename, s }); return { status: 'saved' };
      } } : null };
    });
    const page = await ctx.newPage();
    page.on('pageerror', e => report.console.push(`[${w}] pageerror: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') report.console.push(`[${w}] console: ${m.text()}`); });
    await page.goto(url); await wait(900);
    await page.evaluate(() => document.fonts && document.fonts.ready);
    for (const lv of ['b', 'i', 't', 's']) {
      await page.click(`header [data-level="${lv}"]`); await wait(700);
      await page.locator('#map').screenshot({ path: shot(`map-${lv}-${w}.png`) });
      await page.emulateMedia({ colorScheme: 'dark' }); await wait(300);
      await page.locator('#map').screenshot({ path: shot(`map-${lv}-${w}-dark.png`) });
      await page.emulateMedia({ colorScheme: 'light' }); await wait(200);
      report.pageScroll[`${lv}-${w}`] = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      if (lv !== 'b') {
        const m = await page.evaluate(measure);
        report.levels[`${lv}-${w}`] = { boxes: m.boxes, labels: m.labels, errors: m.issues.filter(x => x.sev === 'error').length, warnings: m.issues.filter(x => x.sev === 'warn').length, stageScrollX: m.stageScrollX };
        fs.writeFileSync(shot(`visual-${lv}-${w}.json`), JSON.stringify(m, null, 1));
      }
    }
    if (w === 1440) {
      // theme: follows the OS, and the toggle flips data-theme in both directions
      const look = () => page.evaluate(() => ({ attr: document.documentElement.getAttribute('data-theme'), bg: getComputedStyle(document.body).backgroundColor }));
      const light = await look();
      await page.emulateMedia({ colorScheme: 'dark' }); await wait(200);
      const dark = await look();
      await page.emulateMedia({ colorScheme: 'light' }); await wait(200);
      const toggle = [];
      if (await page.locator('#themebtn').count()) {
        for (let k = 0; k < 2; k++) { await page.click('#themebtn'); await wait(300); toggle.push(await look()); }
      }
      report.theme = {
        followsOS: light.attr === null && light.bg !== dark.bg,
        toggle: toggle.map(t => t.attr),
        toggles: toggle[0]?.attr === 'dark' && toggle[0].bg === dark.bg && toggle[1]?.attr === 'light' && toggle[1].bg === light.bg,
      };
      // back to "follow the OS" for the checks below
      await page.evaluate(() => { document.documentElement.removeAttribute('data-theme'); try { localStorage.removeItem('ax-theme'); } catch {} });
      // drawer
      await page.click('header [data-level="t"]'); await wait(500);
      const first = page.locator('#world g.dbox[data-id]').first();
      await first.click(); await wait(500);
      report.drawer = await page.evaluate(() => ({ open: document.getElementById('panel').classList.contains('open'), title: document.querySelector('#panel h2')?.textContent || '', hash: location.hash }));
      await page.screenshot({ path: shot('drawer-t.png') });
      await page.keyboard.press('Escape'); await wait(400);
      report.drawer.closedByEsc = await page.evaluate(() => !document.getElementById('panel').classList.contains('open'));
      // tour on b and t
      for (const lv of ['b', 't']) {
        await page.click(`header [data-level="${lv}"]`); await wait(500);
        await page.click('#tourbtn'); await wait(900);
        const n = await page.evaluate(() => window.EXPLORER.tour.length);
        const steps = [];
        for (let k = 0; k < n; k++) {
          if (k) { await page.click('#tourbox [data-t="next"]'); await wait(lv === 'b' ? 1600 : 700); }
          const s = await page.evaluate(() => ({ head: document.querySelector('#tourbox .tourhead')?.textContent || '', litEdges: document.querySelectorAll('#world .dedge.lit').length, litTiles: document.querySelectorAll('#world .tile.lit').length, litBoxes: document.querySelectorAll('#world .dbox.lit').length }));
          steps.push(s);
          await page.screenshot({ path: shot(`tour-${lv}-${k + 1}.png`) });
        }
        report.tour[lv] = { steps: n, unlit: steps.map((s, k) => (lv === 'b' ? s.litTiles : s.litEdges) ? null : k + 1).filter(Boolean) };
        await page.click('#tourbox [data-t="close"]'); await wait(400);
      }
      // exports
      await page.click('header [data-level="s"]'); await wait(600);
      report.exports.visible = await page.evaluate(() => ({ tourHidden: document.getElementById('tourbtn').hidden, group: !document.getElementById('dgexp').hidden, svg: !document.getElementById('dg-svg').hidden, png: !document.getElementById('dg-png').hidden }));
      await page.click('#dg-svg'); await wait(400);
      await page.click('#dg-png'); await wait(2000);
      const saved = await page.evaluate(() => window.__saved);
      report.exports.files = [];
      for (const f of saved) {
        const p = shot(f.filename);
        if (f.s.startsWith('data:image/png;base64,')) fs.writeFileSync(p, Buffer.from(f.s.split(',')[1], 'base64')); else fs.writeFileSync(p, f.s);
        report.exports.files.push({ name: f.filename, bytes: fs.statSync(p).size });
      }
      // glossary
      const g = await page.evaluate(() => document.querySelectorAll('#glist .gcard').length);
      const term = await page.evaluate(() => document.querySelector('#glist .gcard h3')?.textContent || '');
      await page.fill('#gsearch', term.slice(0, 6)); await wait(300);
      const g2 = await page.evaluate(() => document.querySelectorAll('#glist .gcard').length);
      report.glossary = { cards: g, query: term.slice(0, 6), afterSearch: g2, filters: g2 > 0 && g2 < g };
      await page.fill('#gsearch', '');
      await page.locator('#glossary').screenshot({ path: shot('glossary.png') });
    }
    await ctx.close();
  }
} finally { await browser.close(); }
const floorErr = report.textFloor.failures.length;
if (textOnly) {
  console.log(`\ntext floor failures: ${floorErr}. JSON in ${outDir}/text-floor.json`);
  process.exit(floorErr ? 1 : 0);
}

fs.writeFileSync(shot('browser-report.json'), JSON.stringify(report, null, 1));
const visErr = Object.values(report.levels).reduce((a, l) => a + l.errors, 0);
const themeErr = report.theme.followsOS && report.theme.toggles ? 0 : 1;
console.log(JSON.stringify({ levels: report.levels, theme: report.theme, drawer: report.drawer, tour: report.tour, exports: report.exports, glossary: report.glossary, pageScroll: report.pageScroll, consoleErrors: report.console.length }, null, 1));
console.log(`\nvisual errors: ${visErr}, console errors: ${report.console.length}, theme errors: ${themeErr}, text floor failures: ${floorErr}. Screenshots and JSON in ${outDir}`);
process.exit(visErr || themeErr || floorErr || report.console.length ? 1 : 0);
