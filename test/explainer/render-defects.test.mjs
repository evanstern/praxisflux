// TASK-0172: regressions for the three explainer render defects.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { expandPage } from "../../explainer/scripts/lib/includes.mjs";
import { createLookup } from "../../explainer/scripts/lib/lookup.mjs";
import { parse, serialize } from "../../explainer/scripts/lib/markup.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../explainer");

async function expandHtml(html, ctx = {}) {
  const full = { file: "pages/overview.html", page: { id: "overview", panels: [] }, infoLocal: new Map(), infoGlobal: new Map(), infoUsed: new Set(), ...ctx };
  return serialize(await expandPage(parse(html, { file: full.file }), full));
}

test("ladder diagram is capped at its natural width; badge nodes keep it from shrinking", async () => {
  const artifactDir = path.join(PLUGIN_ROOT, "core", "diagrams", "ladder");
  const panels = ["triage", "execute"].map((key) => [key, { key, title: key, mode: "panel", scope: "page", pageId: "overview", source: "panel" }]);
  const html = await expandHtml('<x-diagram kind="ladder" data="example.json"/>', {
    artifactDir,
    lookup: createLookup({ artifactDir, pluginRoot: PLUGIN_ROOT }),
    diagramModuleCache: new Map(),
    infoLocal: new Map(panels),
  });
  const width = Number(/viewBox="0 0 (\d+) /.exec(html)[1]);
  assert.match(html, new RegExp(`style="min-width:${width}px;max-width:${width}px"`));
});

test("ladder without panels may shrink until its 13px text is 12px", async () => {
  const { render } = await import("../../explainer/core/diagrams/ladder/render.mjs");
  const out = render({ stages: [{ id: "a", label: "A" }, { id: "b", label: "B" }] }, { classes: { box: "ex-box", line: "ex-ln", text: "ex-t" } });
  const width = Number(/viewBox="0 0 (\d+) /.exec(out.svg)[1]);
  assert.equal(out.minWidth, Math.ceil((width * 12) / 13));
});

test("code block has no leading newline and no inline-code padding on line one", async () => {
  const html = await expandHtml('<x-example kind="illustrative" lang="js">\nconst a = 1;\nconst b = 2;\n</x-example>');
  assert.match(html, /<code class="ex-code-lang-js">const a = 1;\n/);
  const css = fs.readFileSync(path.join(PLUGIN_ROOT, "core", "patterns", "code", "code.css"), "utf8");
  assert.match(/\.ex-code-pre code \{([^}]*)\}/.exec(css)[1], /padding:\s*0;/);
});

test("a bare < in x-example code is shown as written", async () => {
  const html = await expandHtml('<x-example kind="illustrative" lang="js">if (a < b && i <= n) x = 1 << 2; // </ >\n</x-example>');
  assert.match(html, /if \(a &lt; b && i &lt;= n\) x = 1 &lt;&lt; 2; \/\/ &lt;\/ >/);
});

test("a tag-like < in x-example code fails with the file, the line and the fix", async () => {
  for (const code of ["List<string> v;", "List<Link> v;", "if (a<b) {}", "x</div>"]) {
    await assert.rejects(
      () => expandHtml(`<x-example kind="illustrative" lang="ts">\nok();\n${code}\n</x-example>`),
      /^MarkupError: pages\/overview\.html:[13]: .*write a literal "<" as "&lt;"/,
      code
    );
  }
});

test("a bare < outside x-example is still an error", () => {
  assert.throws(() => parse("<p>a < b</p>"), /expected a tag name/);
});
