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

test("ladder diagram is capped at its natural width and shrinks no further than 12px text", async () => {
  const artifactDir = path.join(PLUGIN_ROOT, "core", "diagrams", "ladder");
  const panels = ["triage", "execute"].map((key) => [key, { key, title: key, mode: "panel", scope: "page", pageId: "overview", source: "panel" }]);
  const html = await expandHtml('<x-diagram kind="ladder" data="example.json"/>', {
    artifactDir,
    lookup: createLookup({ artifactDir, pluginRoot: PLUGIN_ROOT }),
    diagramModuleCache: new Map(),
    infoLocal: new Map(panels),
  });
  const width = Number(/viewBox="0 0 (\d+) /.exec(html)[1]);
  assert.match(html, new RegExp(`style="min-width:${Math.ceil((width * 12) / 13)}px;max-width:${width}px"`));
});

test("code block has no leading newline and no inline-code padding on line one", async () => {
  const html = await expandHtml('<x-example kind="illustrative" lang="js">\nconst a = 1;\nconst b = 2;\n</x-example>');
  assert.match(html, /<code class="ex-code-lang-js">const a = 1;\n/);
  const css = fs.readFileSync(path.join(PLUGIN_ROOT, "core", "patterns", "code", "code.css"), "utf8");
  assert.match(/\.ex-code-pre code \{([^}]*)\}/.exec(css)[1], /padding:\s*0;/);
});
