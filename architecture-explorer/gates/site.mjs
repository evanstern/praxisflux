// gates/site.mjs — architecture-explorer's output gate: a built <OUT>/site/ loads nothing from an
// external host. gates/ only verifies and NEVER writes (docs/skill-patterns.md §5).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { externalLoads } from "../lib/selfcontained.mjs";

const EXTERNAL = `((?:https?:)?//[^'"\`\\s)>]+)`;
// Load sites in JS and CSS. A URL that is only data (a documentation link) matches none of them.
const CODE_LOADS = [
  [`(?<!\\w)fetch\\s*\\(\\s*['"\`]${EXTERNAL}`, "fetch()"],
  [`(?<![\\w.])import\\s*\\(?\\s*['"\`]${EXTERNAL}`, "import"],
  [`(?<![\\w.])(?:import|export)\\b[^;'"\`]*?\\bfrom\\s*['"\`]${EXTERNAL}`, "import ... from"],
  [`@import\\s+(?:url\\()?\\s*['"]?${EXTERNAL}`, "@import"],
  [`(?<![\\w.])url\\(\\s*['"]?${EXTERNAL}`, "url()"],
  [`\\bsrc\\s*=\\s*['"\`]?${EXTERNAL}`, "src="],
];

/** data.js is `window.EXPLORER = <JSON>;` — pure data, which the site escapes. */
function isDataOnly(text) {
  const body = text.replace(/^\s*(?:\/\/[^\n]*\n\s*)*/, "");
  const m = body.match(/^window\.[A-Za-z_$][\w$]*\s*=\s*([\s\S]*?);?\s*$/);
  if (!m) return false;
  try {
    JSON.parse(m[1]);
    return true;
  } catch {
    return false;
  }
}

function codeLoads(text) {
  const out = [];
  for (const [src, label] of CODE_LOADS) {
    for (const m of text.matchAll(new RegExp(src, "g"))) out.push({ label, url: m[1] });
  }
  return out;
}

function siteFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return siteFiles(path);
    return /\.(html|js|css)$/i.test(e.name) ? [path] : [];
  });
}

/** Problems with the site built under `outDir`; [] = pass. */
export function checkSite(outDir) {
  const site = join(outDir, "site");
  if (!existsSync(join(site, "index.html"))) return [`${join(site, "index.html")}: not found; build the site first`];
  const problems = new Set();
  for (const file of siteFiles(site).sort()) {
    const text = readFileSync(file, "utf8");
    if (isDataOnly(text)) continue;
    const loads = /\.html$/i.test(file) ? [...externalLoads(text), ...codeLoads(text)] : codeLoads(text);
    for (const { label, url } of loads) {
      problems.add(`${relative(outDir, file)}: loads an external resource (${label}): ${url}`);
    }
  }
  return [...problems];
}
