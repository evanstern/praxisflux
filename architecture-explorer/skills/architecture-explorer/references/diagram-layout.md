# Diagram layout

One diagram agent per level writes `work/diagrams/<level>.json` in the format of `data-contract.md`. Coordinates are absolute pixels in an SVG viewBox. The layout is by hand, so you decide every position. There is no auto-layout engine, so plan before you write.

The bar for done: **no element overlaps another, every label is readable, and every arrow can be followed with a finger.** `${CLAUDE_PLUGIN_ROOT}/scripts/check_layout.mjs` finds most problems; screenshots find the rest.

## What each level shows

| Level | Purpose | Boxes | Extras |
|---|---|---|---|
| `i` Intermediate | How the parts connect | 15 to 25: the main components per zone | Edge labels in plain words. No numbers. |
| `t` Technical | How a request flows, exactly | 25 to 45: add stores, hooks, policies, security, delivery | Numbered edges `n` = `flows[0]` steps. Security/operations group. Delivery/environments group. `later` items. |
| `s` System | A static picture to download into draw.io | 25 to 40: every deployed piece | Decided boundaries (`kind: "acct"`) and undecided boundaries (`kind: "tbd"`). A legend. No numbers, no tour. A narrower stage scrolls it. |

Use the same names at every level. A box's `node` must exist in the model; boxes for the same component at different levels point at the same node.

## Canvas

- The smallest font size on `i`, `t` and `s` is 12.5 diagram units.
  - Do not plan a label or a tag at a smaller size.
  - The minimum scale is then 0.96 (12 ÷ 12.5).
  - The minimum rendered width is then the natural width × 0.96, rounded up.
- `i`: about 1720 wide, 950 to 1100 tall. The minimum width is the larger of 1250px and the minimum rendered width.
- `t`: about 1890 wide, 1300 to 1450 tall. The minimum width is the larger of 1500px and the minimum rendered width.
- `s`: about 1800 wide, 900 to 1000 tall. The minimum width is the minimum rendered width.
- A stage narrower than the minimum width scrolls horizontally. Do not add width you do not need.
- **Keep the top-left corner empty** (x < 420, y < 70) at every level. The page floats a label pill ("Technical view · Click any box") there.
  - In `s`, design at y ≥ 20 and then add 90 to every y, so the whole top band is free. The exporter crops that band.
- Snap every coordinate to a multiple of 5 (10 is better).

## Groups (zones and layers)

- One group per zone, plus layer groups at `t`/`s` (Security and operations, Delivery and environments, Data).
- Title at `y + 28` (17px bold). Subtitle at `y + 47` (13px).
  - **Keep the top 60px of a group free of boxes**, or 40px when it has no subtitle.
  - A "Later" tag sticks out 10px above a box, so a `later` box needs 70px.
- Leave at least 20px between a group's border and its boxes, and 30 to 50px between groups. Arrows run in those gaps.
- Groups nest (a boundary around zones) or sit apart. **Never let two groups partly overlap.**
- When an arrow must enter a group near its top-left corner, set `end: true` so the title moves to the right.

## Boxes

- Default size is 160 to 260 wide and 70 to 120 tall.
- Title: 16px bold, about 9px per character. Subtitle: 13px, about 7px per character, 16.5px line height.
  - Size the box so the title wraps to 2 lines at most and the subtitle to 3 at most. Remember the 14px side padding.
- Inside a group, line boxes up in rows and columns with equal gaps of 18 to 25px.
- `db` (cylinder) boxes need 10px more height for the cap.
- `actor`: a 200×56 pill, usually outside every group, at the top-left.
- A `later` box puts its tag 10px above its top-right corner. Keep that spot clear of labels and other boxes.

## Edges

- **Orthogonal only**: horizontal and vertical segments.
- Use auto-routing (`fa`/`ta` plus `mx`/`my`) for simple L and Z shapes. Use `pts` when the route must go around things.
- **An edge never passes through a box** that is not its source or target. It may cross a group border.
- Run long edges in the gaps between groups, not through group interiors.
- Leave at least 12px between parallel edges, and between an edge and an unrelated box border.
- Avoid crossings. When one is unavoidable, cross at 90 degrees, away from labels.
- Spread several edges on one side of a box with `fo`/`tof` (for example -40, 0, 40) so they don't share a segment.
- Arrowheads point at the receiver. For request and response pairs, draw one edge and use `back` for the tour, unless both directions need labels.
- `dash: true` means planned or optional (future work, legend sample). Draw confirmed paths solid.
- Branching: one trunk edge to the main target, then a second edge whose `pts` starts at a point on the trunk (a T-junction). Use it for "the same gateway also routes to X".

## Labels

- 12.5px bold in a `--card` pill 24px tall. Width ≈ 7px × characters + 14, plus 28 with a step number.
- Put `lp` on a straight segment, at least 20px from any corner. It must not cover a box, group title, "Later" tag or another label.
- In tight spots, move the label along its segment or shorten the text. Never let it overlap.
- `n` step badges, at `t` only: label every edge of `flows[0]` with its number. The tour's `t.steps[].n` refers to these numbers.

## Tour lighting

- `tour: [k, …]` lights the edge, and both its end boxes, during tour step k (0-based).
- Every tour step must light at least one edge at `i` and at `t`.
- Every edge of `flows[0]` must be lit by at least one step.

## System level specifics

- Draw a `kind: "acct"` group around everything in the main boundary: an account, a repository or a host project.
- Draw each other boundary as a separate `acct` or `tbd` group.
- Show external SaaS and vendor systems in their own group on the right.
- Add a legend in a free corner: a `later` sample box and a dashed sample edge, both with `legend: true`.
- Keep it complete but calm: one box per deployed piece, fewer labels than `t`, and no step numbers.

## Workflow

1. Sketch the zones on a grid first: columns for request order (actor → web → API → services → data), rows for layers. Write the group rectangles.
2. Place boxes inside the groups.
3. Route edges: the main flow first, then the secondary ones.
4. Place labels.
5. Run `node ${CLAUDE_PLUGIN_ROOT}/scripts/check_layout.mjs <OUT>/work/diagrams/<level>.json`. Fix every `error` and as many `warn` items as you can. Repeat until it reports 0 errors.
6. When the site exists, the verifier screenshots each level. Fix what it reports (`checks/visual-<level>.json`).

Report the final error and warning counts, plus anything you could not resolve.
