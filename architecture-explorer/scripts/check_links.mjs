#!/usr/bin/env node
// Verify every URL in work/docs.json and write the result back (ok, status, checked).
//
// Usage: node check_links.mjs <OUT>/work/docs.json
// A link is ok when it answers 2xx/3xx (after redirects). Some sites refuse HEAD or
// automated agents; the script retries with GET and a browser-like User-Agent.
// Exit code 1 when any link fails.
import fs from "node:fs";
import { runAsCli } from "../lib/cli.mjs";

const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";
const TIMEOUT_MS = 20000;
const CONCURRENCY = 8;
/** HEAD answers that mean "try GET": the server refused HEAD or the automated agent. */
const RETRY_WITH_GET = [400, 403, 405, 429];

/** Probe one URL. Returns [status, finalUrl]; status is a number or an "error…" string. */
async function probe(url, fetchImpl) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const res = await fetchImpl(url, {
        method,
        headers: { "User-Agent": UA, Accept: "text/html,*/*" },
        redirect: "follow",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      await res.body?.cancel();
      const ok = res.status >= 200 && res.status < 400;
      if (ok) return [res.status, res.redirected ? res.url : url];
      if (method === "GET" || !RETRY_WITH_GET.includes(res.status)) return [res.status, url];
    } catch (e) {
      if (method === "GET") return [`error: ${e.name}`, url];
    }
  }
  return ["error", url];
}

const localDate = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");

/**
 * Check every entry of the docs.json at `path` that has a `url`, and write the file back.
 * Returns { total, bad, lines }. `fetchImpl` is injectable so tests make no network calls.
 */
export async function checkLinks(path, { fetchImpl = globalThis.fetch, date = new Date() } = {}) {
  const docs = JSON.parse(fs.readFileSync(path, "utf8"));
  const items = Object.entries(docs).filter(([, d]) => d && typeof d === "object" && d.url);
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await probe(items[i][1].url, fetchImpl);
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, worker));

  const checked = localDate(date);
  const lines = [];
  let bad = 0;
  items.forEach(([key, d], i) => {
    const [status, final] = results[i];
    const ok = typeof status === "number" && status >= 200 && status < 400;
    Object.assign(d, { ok, status, checked });
    if (final !== d.url) d.final = final;
    if (!ok) bad += 1;
    lines.push(`${ok ? "OK " : "BAD"} ${String(status).padStart(6)}  ${key.padEnd(24)} ${d.url}`);
  });
  fs.writeFileSync(path, JSON.stringify(docs, null, 1));
  return { total: items.length, bad, lines };
}

if (runAsCli(import.meta.url)) {
  const path = process.argv[2];
  if (!path) {
    console.error("usage: check_links.mjs <docs.json>");
    process.exit(1);
  }
  const { total, bad, lines } = await checkLinks(path);
  for (const line of lines) console.log(line);
  console.log(`\n${total} links, ${bad} failing. Failing links get ok=false and are left out of the site.`);
  process.exit(bad ? 1 : 0);
}
