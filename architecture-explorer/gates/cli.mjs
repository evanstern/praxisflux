#!/usr/bin/env node
// gates/cli.mjs — run the site gate. Usage: node cli.mjs <OUT>. Read-only.
// Exit 0 = pass, 1 = problems, 2 = usage.
import { runAsCli } from "../lib/cli.mjs";
import { checkSite } from "./site.mjs";

if (runAsCli(import.meta.url)) {
  const out = process.argv[2];
  if (!out) {
    console.error("usage: node cli.mjs <OUT>");
    process.exit(2);
  }
  const problems = checkSite(out);
  if (problems.length) {
    console.error("site gate failed:");
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log("site gate passed: no external loads");
}
