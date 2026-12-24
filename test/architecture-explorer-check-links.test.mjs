import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkLinks } from "../architecture-explorer/scripts/check_links.mjs";

// No test here makes a network call: every probe goes through an injected fetch.
function docsFile(t, docs) {
  const dir = mkdtempSync(join(tmpdir(), "ax-links-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, "docs.json");
  writeFileSync(path, JSON.stringify(docs));
  return path;
}

function fakeFetch(answers) {
  const calls = [];
  const impl = async (url, { method, headers }) => {
    calls.push(`${method} ${url}`);
    assert.match(headers["User-Agent"], /Mozilla/);
    const a = answers[url][method];
    if (a instanceof Error) throw a;
    return { status: a.status, redirected: Boolean(a.url), url: a.url ?? url, body: null };
  };
  return { impl, calls };
}

const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const date = new Date(2026, 11, 24);

test("architecture-explorer check_links: an ok link is written back, and redirects set final", async (t) => {
  const path = docsFile(t, { a: { url: "https://a.test" }, b: { url: "https://b.test/old" }, note: { t: "no url" } });
  const { impl, calls } = fakeFetch({
    "https://a.test": { HEAD: { status: 200 } },
    "https://b.test/old": { HEAD: { status: 200, url: "https://b.test/new" } },
  });
  const r = await checkLinks(path, { fetchImpl: impl, date });
  assert.deepEqual([r.total, r.bad], [2, 0]);
  const docs = read(path);
  assert.deepEqual(docs.a, { url: "https://a.test", ok: true, status: 200, checked: "2026-12-24" });
  assert.equal(docs.b.final, "https://b.test/new");
  assert.deepEqual(docs.note, { t: "no url" });
  assert.equal(calls.length, 2);
});

test("architecture-explorer check_links: a failing link gets ok=false; a 404 HEAD is not retried", async (t) => {
  const path = docsFile(t, { gone: { url: "https://gone.test" }, down: { url: "https://down.test" } });
  const down = new TypeError("fetch failed");
  const { impl, calls } = fakeFetch({
    "https://gone.test": { HEAD: { status: 404 } },
    "https://down.test": { HEAD: down, GET: down },
  });
  const r = await checkLinks(path, { fetchImpl: impl, date });
  assert.equal(r.bad, 2);
  const docs = read(path);
  assert.deepEqual([docs.gone.ok, docs.gone.status], [false, 404]);
  assert.deepEqual([docs.down.ok, docs.down.status], [false, "error: TypeError"]);
  assert.ok(!calls.includes("GET https://gone.test"));
});

test("architecture-explorer check_links: a refused HEAD falls back to GET", async (t) => {
  const path = docsFile(t, { a: { url: "https://a.test" } });
  const { impl, calls } = fakeFetch({ "https://a.test": { HEAD: { status: 405 }, GET: { status: 200 } } });
  const r = await checkLinks(path, { fetchImpl: impl, date });
  assert.equal(r.bad, 0);
  assert.equal(read(path).a.status, 200);
  assert.deepEqual(calls, ["HEAD https://a.test", "GET https://a.test"]);
});
