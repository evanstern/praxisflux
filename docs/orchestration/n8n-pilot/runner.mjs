#!/usr/bin/env node
// runner.mjs — the host-side execution service for the n8n pilot (TASK-22).
//
// n8n (in Docker) owns SEQUENCING and HUMAN TOUCHPOINTS only; every step that needs the host
// toolchain (claude CLI, backlog, git, node) runs here, behind explicit whitelisted endpoints.
// This is the "checkout service" seam from decision-1: the orchestrator never shells into a
// repo itself, it asks this service to perform a named step and gets JSON back.
//
//   node runner.mjs [port]           # default 8787
//
// Endpoints (all POST, JSON body, JSON reply):
//   /checkout {fixture:"lagging"|"exceeds"} -> {runId, dir}       fresh scratch target
//   /checkout {target:"/path/to/repo"}      -> {runId, dir, branch}  REAL repo: work happens
//                                              on a fresh pilot/<runId> branch off main
//   /agent    {runId, prompt?, correction?} -> {exit, round, receipt}  headless claude -p
//                                              (docs/headless-runner.md recipe; `correction`
//                                              carries a gate's failure text verbatim)
//   /reconcile {runId}                      -> {ran, planEmpty}  pure-sync round: run
//                                              spec-bridge plan and execute its emitted
//                                              `backlog task edit` lines verbatim — no
//                                              model, no claude session, ever
//   /gate     {runId}                       -> {pass, failureText}  verdict by artifacts:
//                                              spec-bridge plan prints nothing AND check
//                                              exits 0 with no lag warnings
//   /notify   {runId, resumeUrl}            -> logged + stored: how the human learns where
//                                              to send the approval
//   /finish   {runId, approvedBy}           -> {merged}  the human tier's landing point:
//                                              commit the branch and merge it into main
//
// Tier map (decision-1 vocabulary): /checkout /gate /reconcile — tier 1 deterministic ·
// /agent — tier 2 model · /notify + /finish — tier 3, only reachable through n8n's human
// approval.
import { createServer } from "node:http";
import { mkdtempSync, writeFileSync, mkdirSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";

const PRAXISFLUX = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SPEC_CLI = join(PRAXISFLUX, "spec-bridge", "gates", "cli.mjs");
const PORT = Number(process.argv[2]) || 8787;
const LOG = join(dirname(fileURLToPath(import.meta.url)), "runner.log");
const runs = new Map(); // runId -> { dir, branch?, agentRounds }

const log = (line) => { const s = `[${new Date().toISOString()}] ${line}`; console.log(s); appendFileSync(LOG, s + "\n"); };
const git = (cwd, ...args) => execFileSync("git", ["-c", "user.email=pilot@n8n", "-c", "user.name=n8n pilot", ...args], { cwd, encoding: "utf8" }).trim();
const newRunId = () => `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function scratchFixture(fixture) {
  const dir = mkdtempSync(join(tmpdir(), "n8n-pilot-"));
  git(dir, "init", "-q");
  execFileSync("backlog", ["init", "pilot", "--defaults", "--no-agent-instructions", "--check-branches", "false"], { cwd: dir });
  execFileSync("backlog", ["task", "create", "Payments feature", "-d", "Spec: specs/001-pay/", "--plain"], { cwd: dir });
  mkdirSync(join(dir, "specs", "001-pay"), { recursive: true });
  writeFileSync(join(dir, "specs", "001-pay", "spec.md"), "s");
  writeFileSync(join(dir, "specs", "001-pay", "plan.md"), "p");
  const allDone = fixture === "done-eligible";
  writeFileSync(join(dir, "specs", "001-pay", "tasks.md"),
    `## Phase 1: Setup\n- [x] T001 a\n\n## Phase 2: Core\n- [${allDone ? "x" : " "}] T002 b\n`);
  if (fixture === "exceeds") {
    // The forced-failure scenario is REAL: the board claims Done while the spec proves
    // In Progress — the gate's own failure text becomes the agent's corrective prompt.
    execFileSync("backlog", ["task", "edit", "TASK-1", "-s", "Done"], { cwd: dir });
  }
  if (allDone) {
    // The promotion scenario: spec fully proven, board lagging at In Progress — sync's
    // Done-eligible -> Done move happens in the pipeline, the human approves the landing.
    execFileSync("backlog", ["task", "edit", "TASK-1", "-s", "In Progress"], { cwd: dir });
  }
  git(dir, "add", "-A");
  git(dir, "commit", "-qm", `fixture: ${fixture}`);
  return { dir };
}

function checkout({ fixture, target }) {
  const runId = newRunId();
  if (target) {
    // Per-run isolation (pilot finding, demonstrated live): the run gets its OWN working
    // tree via git worktree — the target's checkout is never touched, so humans (or other
    // sessions) switching branches there mid-run are non-events, and concurrent runs of
    // the same target coexist.
    const branch = `pilot/${runId}`;
    const wt = join(mkdtempSync(join(tmpdir(), "n8n-pilot-wt-")), "run");
    execFileSync("git", ["-C", target, "worktree", "add", "-b", branch, wt, "main"], { encoding: "utf8" });
    runs.set(runId, { dir: wt, target, branch, agentRounds: 0 });
    log(`checkout ${runId}: REAL target ${target} → isolated worktree ${wt} on ${branch}`);
    return { runId, dir: wt, branch, target };
  }
  const { dir } = scratchFixture(fixture || "lagging");
  runs.set(runId, { dir, agentRounds: 0 });
  log(`checkout ${runId}: scratch fixture '${fixture || "lagging"}' at ${dir}`);
  return { runId, dir, fixture: fixture || "lagging" };
}

function agent({ runId, prompt, correction }) {
  const run = runs.get(runId);
  if (!run) throw new Error(`unknown runId ${runId}`);
  if (run.agentRounds >= 3) throw new Error(`agent round limit (3) reached for ${runId} — this needs a human`);
  run.agentRounds++;
  const base = prompt && prompt.trim() ? prompt : "/spec-bridge:sync";
  const p = correction && correction.trim()
    ? `${base}\n\nA gate rejected the current state. Fix exactly what it names, nothing else:\n${correction}`
    : base;
  log(`agent ${runId} round ${run.agentRounds}: ${p.split("\n")[0].slice(0, 100)}`);
  const r = spawnSync("claude", [
    "-p", p,
    "--allowedTools", "Bash(node:*),Bash(backlog:*),Bash(git:*),Bash(bash:*),Bash(chmod:*),Read,Write,Edit,Glob,Grep",
    "--output-format", "json",
  ], { cwd: run.dir, encoding: "utf8", timeout: 600_000 });
  let receipt = {};
  try { receipt = JSON.parse(r.stdout); } catch { /* receipt stays diagnostic-only */ }
  const out = {
    exit: r.status,
    round: run.agentRounds,
    receipt: { num_turns: receipt.num_turns, duration_ms: receipt.duration_ms, total_cost_usd: receipt.total_cost_usd, subtype: receipt.subtype },
  };
  log(`agent ${runId} round ${run.agentRounds} done: exit=${out.exit} turns=${out.receipt.num_turns} cost=$${out.receipt.total_cost_usd}`);
  return out;
}

function reconcile({ runId }) {
  const run = runs.get(runId);
  if (!run) throw new Error(`unknown runId ${runId}`);
  // Tier 1's answer to pure-bookkeeping gate failures: plan already computed the exact
  // reconciling commands, so execute them deterministically — the model becomes the
  // escalation, not the default. No claude session is ever spawned here.
  const runPlan = () => spawnSync("node", [SPEC_CLI, "plan", "."], { cwd: run.dir, encoding: "utf8" });
  const plan = runPlan();
  const context = [], commands = [];
  for (const line of plan.stdout.split("\n")) {
    if (!line.trim()) continue;
    if (line.startsWith("#")) { context.push(line); continue; }
    // Safety rail: plan emits shell-quoted `backlog task edit` lines for verbatim use —
    // anything else in its stdout is a bug upstream, never something to execute.
    if (!line.startsWith("backlog task edit ")) throw new Error(`reconcile ${runId}: plan emitted a non-command line, refusing to execute: ${line}`);
    commands.push(line);
  }
  log(`reconcile ${runId}: plan emitted ${commands.length} command(s)${context.length ? ` (+${context.length} comment(s))` : ""}`);
  const ran = [];
  for (const cmd of commands) {
    const r = spawnSync("bash", ["-c", cmd], { cwd: run.dir, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`reconcile ${runId}: command failed (exit ${r.status}): ${cmd}\n${(r.stderr || r.stdout || "").trim()}`);
    ran.push(cmd);
  }
  log(`reconcile ${runId}: executed ${ran.length} command(s)`);
  const replan = runPlan();
  // Honest report, no retry: a non-empty re-plan means this failure wasn't pure bookkeeping.
  const planEmpty = replan.status === 0 && replan.stdout.trim() === "";
  log(`reconcile ${runId}: re-plan ${planEmpty ? "empty — board reconciled" : "NON-EMPTY — needs escalation"}`);
  return { ran, planEmpty, context };
}

function gate({ runId }) {
  const run = runs.get(runId);
  if (!run) throw new Error(`unknown runId ${runId}`);
  // The check half runs the PUBLISHED npm artifact — the pilot consumes the same
  // @praxisflux/gates surface any external orchestrator would, not a repo checkout.
  const check = spawnSync("npx", ["-y", "@praxisflux/gates", "--gates", "spec-bridge", "--path", "."],
    { cwd: run.dir, encoding: "utf8", timeout: 120_000 });
  // plan-empty is the reconciliation half (plan is part of the plugin, not the npm gate CLI).
  const plan = spawnSync("node", [SPEC_CLI, "plan", "."], { cwd: run.dir, encoding: "utf8" });
  const planEmpty = plan.status === 0 && plan.stdout.trim() === "";
  const checkPass = check.status === 0 && !/warn:/m.test(check.stdout);
  const pass = planEmpty && checkPass;
  log(`gate ${runId}: ${pass ? "PASS" : "FAIL"} (planEmpty=${planEmpty} npxCheckExit=${check.status})`);
  return {
    pass,
    // The corrective prompt for the agent node, verbatim — the gates already speak model.
    failureText: pass ? "" : [plan.stdout.trim(), check.stdout.trim()].filter(Boolean).join("\n"),
  };
}

function notify({ runId, resumeUrl }) {
  const run = runs.get(runId);
  if (run) run.resumeUrl = resumeUrl;
  log(`APPROVAL NEEDED ${runId}: curl -X POST '${resumeUrl}' -H 'content-type: application/json' -d '{"approvedBy":"<you>"}'`);
  return { notified: true };
}

function finish({ runId, approvedBy, land, prTitle }) {
  const run = runs.get(runId);
  if (!run) throw new Error(`unknown runId ${runId}`);
  if (!approvedBy) throw new Error("finish requires approvedBy — this endpoint is the human tier's landing point");
  git(run.dir, "add", "-A");
  const dirty = git(run.dir, "status", "--porcelain");
  if (dirty) git(run.dir, "commit", "-qm", `pilot ${runId}: work approved by ${approvedBy}`);
  let merged = null;
  if (run.target && land === "pr") {
    // PR landing: for targets with a PR flow (praxisflux itself), approval gates PR
    // CREATION, never a direct merge — the target's CI and review stay authoritative.
    git(run.dir, "push", "-u", "origin", run.branch);
    const pr = execFileSync("gh", ["pr", "create",
      "--head", run.branch,
      "--title", prTitle || `pilot ${runId}: pipeline run approved by ${approvedBy}`,
      "--body", `Produced by the praxisflux pipeline (run ${runId}), approved by ${approvedBy} at the Wait node. Verification and merge stay with the target's own CI/review flow.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)`,
    ], { cwd: run.dir, encoding: "utf8" }).trim();
    execFileSync("git", ["-C", run.target, "worktree", "remove", run.dir], { encoding: "utf8" });
    git(run.target, "branch", "-D", run.branch); // pushed — the remote branch is the record
    log(`finish ${runId}: approved by ${approvedBy}, PR ${pr}`);
    return { pr, approvedBy, branch: run.branch };
  }
  if (run.target) {
    // Landing needs a stable main in the TARGET. This is tier-3 — a human is present by
    // definition — so an unstable target fails loudly (worktree left intact for inspection)
    // rather than force-switching anything under anyone.
    const targetBranch = git(run.target, "branch", "--show-current");
    if (targetBranch !== "main")
      throw new Error(`target is on '${targetBranch}', not main — check out a clean main in ${run.target}, then re-approve. Run's work is safe on ${run.branch} (worktree kept: ${run.dir})`);
    if (git(run.target, "status", "--porcelain"))
      throw new Error(`target working tree is dirty — commit/stash in ${run.target}, then re-approve. Run's work is safe on ${run.branch} (worktree kept: ${run.dir})`);
    git(run.target, "merge", "--no-ff", "-q", "-m", `pilot ${runId}: merge ${run.branch} — approved by ${approvedBy}`, run.branch);
    merged = git(run.target, "rev-parse", "--short", "HEAD");
    execFileSync("git", ["-C", run.target, "worktree", "remove", run.dir], { encoding: "utf8" });
    git(run.target, "branch", "-d", run.branch);
  } else {
    merged = git(run.dir, "rev-parse", "--short", "HEAD");
  }
  log(`finish ${runId}: approved by ${approvedBy}, HEAD ${merged}`);
  return { merged, approvedBy, branch: run.branch ?? null };
}

const HANDLERS = { "/checkout": checkout, "/agent": agent, "/reconcile": reconcile, "/gate": gate, "/notify": notify, "/finish": finish };

createServer((req, res) => {
  const send = (code, obj) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };
  const handler = HANDLERS[req.url];
  if (req.method !== "POST" || !handler) return send(404, { error: `no such step: ${req.method} ${req.url}` });
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    try {
      const t0 = Date.now();
      const result = handler(body ? JSON.parse(body) : {});
      send(200, { ok: true, step: req.url, ms: Date.now() - t0, ...result });
    } catch (e) {
      log(`ERROR ${req.url}: ${e.message}`);
      send(500, { ok: false, step: req.url, error: String(e.message || e) });
    }
  });
}).listen(PORT, () => log(`n8n-pilot runner on http://localhost:${PORT} — steps: ${Object.keys(HANDLERS).join(" ")}`));
