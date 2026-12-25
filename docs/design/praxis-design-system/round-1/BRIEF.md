# Praxis design system — round 1 brief (TASK-0165)

Scope (operator, 2026-12-24): one design system for every page-building plugin —
explainer, architecture-explorer, codebase-to-course, research `vault-artifact`. The
educate deck template is a fifth consumer, because it carries a stamped copy of the shared
tokens.

## Binding constraints (every option is checked against these)

| # | Constraint | Source |
|---|---|---|
| C1 | No external load of any kind: no webfont, CDN, remote image or script. System font stacks only. | `explainer/gates/check.mjs`, `architecture-explorer/gates/site.mjs`, `research/gates/artifact.mjs`, `lib/selfcontained.mjs` |
| C2 | Light and dark. Follow the OS, and let an on-page toggle override it in both directions. | `lib/html/base.html` theme contract |
| C3 | Text contrast at least 4.5:1 on its background, in both modes. Minimum text size 12px. Visible focus rings. Respect reduced motion. | `architecture-explorer/.../site-spec.md`, `explainer/core/rules/house-style.json` |
| C4 | Colour reaches pages through CSS custom properties. Component CSS carries no literal colour. | `test/explainer/patterns*.test.mjs` |
| C5 | `var()` does not resolve in SVG presentation attributes; diagrams take colour through CSS rules or computed values. | `lib/toolkit/svg-diagrams.md` |
| C6 | Each plugin stays independently installable. A shared asset ships vendored through `lib/`; no runtime cross-plugin lookup. | `AGENTS.md`, `docs/skill-patterns.md` §8 |
| C7 | The system needs status colours (good, caution, bad), a "later / to be decided" treatment, and at least five distinguishable series colours for diagrams and charts. | explainer tokens, explorer `--later`, course actors 1–5 |

## Conflicts the design must settle (not yet decided)

- `docs/skill-patterns.md` §8 says token *names* are shared and palette *values* stay
  per-plugin. One suite palette changes that policy.
- codebase-to-course loads Google Fonts and bans cold whites and blues in its `SKILL.md`.
  C1 removes its webfonts. A cool direction contradicts its ban.
- architecture-explorer is light-only today. C2 gives it a dark mode.
- Token names differ: `--ex-*` (explainer), `--color-*` (course), bare names (`base.html`,
  explorer). Explorer's `--accent` is a button fill, not a link colour.
- No praxis identity exists: no logo, wordmark or voice guide.

## What every option file shows (same content, same states)

One self-contained HTML file per option. Light by default, with a working light/dark
toggle. Sections in this order, with this exact copy:

1. **Masthead.** Wordmark "praxis". Tagline: "A status can never exceed the artifacts that
   prove it." One line stating the option's thesis and one line stating its risk.
2. **Tokens.** Swatches for every colour token with its name and hex, in the current mode.
   Type specimen: display, heading, body, small, mono — each showing its stack and size.
   Spacing and radius scales.
3. **Explainer surface.** Sticky topbar with title "How gates work" and section nav
   (Overview · Stop hooks · CI · Sources). Eyebrow "Architecture site". A `callout`
   (caution): "A risk, gotcha, or easy-to-miss precondition worth flagging before the
   reader acts." A `stats` row: "9 Repos routed / 42 Tokens defined / 6 Stages gated". A
   `cards` row of three; first card: "Walkthrough — A call, its result, and who handles it
   next." A code block:
   `node grounding-wiki/gates/cli.mjs freshness . docs/wiki` with output
   `OK: 47 note(s) fresh against their pinned sources.`
4. **Architecture-explorer surface.** Header band "praxisflux" with a "Draft" pill and the
   level control (Overview · Intermediate · Technical · System; Technical selected). A
   box-and-arrow diagram in inline SVG: group "Gates" holding boxes "Stop hooks",
   "Plugin gates" and "gate-runner"; arrows "10 Stop event", "11 runStopHook(gates)",
   "12 check(root)" with numbered step badges; one box lit (tour highlight), one box
   selected, and one "Later" box "pdlc ports" with a dashed stroke. A tour box:
   "Step 5 of 7 — The Stop hook fires. Claude Code ends a turn and runs each plugin's Stop
   hook." with Back / Next buttons. A details panel for "gate-runner": "The shared harness
   every Stop hook calls. Exit 0 allows the turn to end; exit 2 blocks it."
5. **Course surface.** Module header "Gates — The Inspector Who Can't Be Sweet-Talked" with
   subtitle "How a tiny, stubborn script stops Claude from saying "done" when it isn't".
   Progress nav showing module 3 of 6. A quiz: question "A task says Done but its spec
   boxes are unticked. What does the gate do?" with three answers, shown in three states:
   unanswered, answered correctly ("Blocks the turn"), answered wrongly ("Marks it Done").
   A translation block: left "exit 2", right "The gate refuses to let the turn end."
6. **Research briefing surface.** Verdict first: "Don't add retrieval infrastructure.
   Formalize the tier structure the wiki already half-has, and change the consumption
   protocol." A data table: Tier / Budget / Loaded when — INDEX line, about 160 chars,
   always; Capsule, 500 chars, whole-corpus orientation; Note body, 8,000 chars,
   just-in-time. A bar chart in inline SVG with five series colours and axis titles. Three
   callouts: default, warn, ok.
7. **States strip.** Buttons (primary, secondary, disabled), a link, a focused control,
   and status chips: good "fresh", caution "stale", bad "blocked", neutral "to be decided".

## Output

`docs/design/praxis-design-system/round-1/<option>.html`. Nothing else is written.
