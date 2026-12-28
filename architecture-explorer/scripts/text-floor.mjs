// Text floor measure for shoot.mjs (site-spec.md "Stage scale"): no diagram text renders under 12 CSS px.
// Importing this file launches nothing; the tests use the pure functions.
export const FLOOR_PX = 12;
// 12.5 units at the minimum scale is exactly 12px; allow for float and layout rounding.
const TOLERANCE = 0.01;
const WIDTHS = [[1280, 800], [375, 812]];

export function renderedPx(fontSize, renderedWidth, viewBoxWidth) {
  return fontSize * renderedWidth / viewBoxWidth;
}

export function textFloor({ texts, renderedWidth, viewBoxWidth }, floor = FLOOR_PX) {
  const sized = texts.map(t => ({ text: t.text, px: renderedPx(t.fontSize, renderedWidth, viewBoxWidth) }));
  const offenders = sized.filter(t => !(t.px >= floor - TOLERANCE)).map(t => ({ text: t.text, px: Math.round(t.px * 100) / 100 }));
  const min = sized.length ? Math.round(Math.min(...sized.map(t => t.px)) * 100) / 100 : null;
  return { texts: sized.length, under: offenders.length, min, offenders };
}

export function stageProblems(s) {
  const out = [];
  if (s.pageScroll) out.push('the page scrolls horizontally');
  if (!s.scrolls) return out;
  if (s.dataScrolls !== 'true') out.push('the stage scrolls without data-scrolls="true"');
  if (s.tabindex !== '0' || !s.role || !s.label) out.push('the scrolling stage lacks tabindex="0", a role or an accessible name');
  if (!s.focused) out.push('the scrolling stage does not take keyboard focus');
  else if (!s.arrowScrolls) out.push('the Right arrow does not scroll the focused stage');
  return out;
}

// Runs inside the page.
function sample() {
  const svg = document.getElementById('map');
  const texts = [...svg.querySelectorAll('text, tspan, textPath')]
    .filter(el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))
    .filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')
    .map(el => ({ text: el.textContent.trim(), fontSize: parseFloat(getComputedStyle(el).fontSize) }));
  return { texts, renderedWidth: svg.getBoundingClientRect().width, viewBoxWidth: svg.viewBox.baseVal.width };
}

async function checkStage(page) {
  const s = await page.evaluate(() => {
    const stage = document.querySelector('.stage');
    stage.scrollLeft = 0;
    const scrolls = stage.scrollWidth > stage.clientWidth + 1;
    if (scrolls) stage.focus({ preventScroll: true });
    return {
      pageScroll: document.documentElement.scrollWidth > innerWidth + 1, scrolls,
      dataScrolls: stage.dataset.scrolls ?? null, tabindex: stage.getAttribute('tabindex'), role: stage.getAttribute('role'),
      label: stage.getAttribute('aria-label'), focused: document.activeElement === stage,
    };
  });
  if (s.focused) {
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(500);
    s.arrowScrolls = await page.evaluate(() => { const st = document.querySelector('.stage'), x = st.scrollLeft; st.scrollLeft = 0; st.blur(); return x > 0; });
  }
  return s;
}

// Measures every level at 1280px and 375px wide, the zone floors and the first tour step included.
export async function measureTextFloor(browser, url) {
  const views = {}, failures = [];
  for (const [w, h] of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    await page.goto(url); await page.waitForTimeout(900);
    await page.evaluate(() => document.fonts && document.fonts.ready);
    const record = async name => {
      const r = textFloor(await page.evaluate(sample));
      views[`${name}-${w}`] = r;
      if (r.under) failures.push(`${name}-${w}: ${r.under} of ${r.texts} text elements under ${FLOOR_PX}px (smallest ${r.min}px)`);
      if (!r.texts) failures.push(`${name}-${w}: no text measured`);
    };
    for (const lv of ['b', 'i', 't', 's']) {
      try {
        await page.click(`header [data-level="${lv}"]`, { timeout: 5000 }); await page.waitForTimeout(700);
        await record(lv);
        for (const p of stageProblems(await checkStage(page))) failures.push(`${lv}-${w}: ${p}`);
        if (lv === 'b') {
          const zones = await page.$$eval('#world g.tile[data-id]', els => els.map(e => e.dataset.id));
          for (const id of zones) {
            await page.click(`#world g.tile[data-id="${id}"]`, { timeout: 5000 }); await page.waitForTimeout(900);
            await record(`b:${id}`);
            await page.keyboard.press('Escape'); await page.waitForTimeout(900);
          }
        }
        if (lv !== 's' && await page.locator('#tourbtn').isVisible()) {
          await page.click('#tourbtn', { timeout: 5000 }); await page.waitForTimeout(900);
          await record(`${lv}:tour`);
          await page.click('#tourbox [data-t="close"]', { timeout: 5000 }); await page.waitForTimeout(400);
        }
      } catch (e) {
        failures.push(`${lv}-${w}: measure stopped: ${e.message.split('\n')[0]}`);
      }
    }
    await ctx.close();
  }
  return { floorPx: FLOOR_PX, views, failures };
}
