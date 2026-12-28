import { test } from "node:test";
import assert from "node:assert/strict";
import { renderedPx, stageProblems, textFloor } from "../architecture-explorer/scripts/text-floor.mjs";

// Spec 088: diagram text renders at 12 CSS pixels or more. Importing the module launches no browser.
const texts = [{ text: "label", fontSize: 12.5 }, { text: "title", fontSize: 16 }];

test("architecture-explorer text floor: rendered size is font size times width over viewBox width", () => {
  assert.equal(renderedPx(12.5, 900, 1800), 6.25);
});

test("architecture-explorer text floor: a System diagram shrunk to the stage is under the floor", () => {
  const r = textFloor({ texts, renderedWidth: 1200, viewBoxWidth: 1800 });
  assert.deepEqual([r.texts, r.under, r.min], [2, 2, 8.33]);
  assert.deepEqual(r.offenders[0], { text: "label", px: 8.33 });
});

test("architecture-explorer text floor: the minimum rendered width passes, one pixel row less fails", () => {
  assert.equal(textFloor({ texts, renderedWidth: 1728, viewBoxWidth: 1800 }).under, 0);
  assert.equal(textFloor({ texts, renderedWidth: 1724, viewBoxWidth: 1800 }).under, 1);
});

test("architecture-explorer text floor: a scrolling stage must be keyboard reachable and the page still", () => {
  const good = { pageScroll: false, scrolls: true, dataScrolls: "true", tabindex: "0", role: "region", label: "x", focused: true, arrowScrolls: true };
  assert.deepEqual(stageProblems(good), []);
  assert.deepEqual(stageProblems({ pageScroll: false, scrolls: false }), []);
  assert.equal(stageProblems({ ...good, pageScroll: true }).length, 1);
  assert.equal(stageProblems({ ...good, dataScrolls: null, tabindex: null, focused: false }).length, 3);
  assert.equal(stageProblems({ ...good, arrowScrolls: false }).length, 1);
});
