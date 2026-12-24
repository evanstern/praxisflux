# Data contract

Every agent reads or writes these files. Field names are fixed. The site builder reads them, and the checks in `${CLAUDE_PLUGIN_ROOT}/scripts/` parse them.

All work lives in the run's output folder (`<OUT>`):

```text
<OUT>/
  work/
    state.json          orchestrator checkpoint (phases done, user answers)
    intake.md           the answers from the interview
    sources/            copies or notes of every input the user gave
    model.json          architect: components, zones, flows, decisions
    content/<zone>.json writers: per-component texts, one file per zone
    docs.json           docs agent: verified documentation links
    terms.json          glossary agent: extra glossary terms
    tour.json           tour agent: the "Watch a request" steps
    diagrams/i.json     diagram agents: one file per diagram level
    diagrams/t.json
    diagrams/s.json
    images/src/         raw generated images (png) or svg icons
    checks/             reports written by scripts and the verifier
  site/
    index.html          builder
    app.js              builder
    data.js             assembled by ${CLAUDE_PLUGIN_ROOT}/scripts/assemble.mjs from work/*.json
    img/                final images (webp or svg)
```

Text values are plain strings in English. Never put HTML in them; the site escapes everything.

## model.json (architect)

```json
{
  "system": {
    "id": "system",
    "name": "Harbor",
    "tagline": "Order management for a small online shop",
    "audience": "whole team, from non-technical to engineers",
    "provider": "aws | azure | gcp | mixed | on-prem | none"
  },
  "sources": ["Harbor design doc v3", "planning meeting transcript"],
  "zones": [
    { "id": "identity", "name": "Identity", "sub": "Amazon Cognito", "cell": [0, 1], "summary": "..." }
  ],
  "roads": [["identity", "web"], ["web", "orders"]],
  "components": [
    {
      "id": "cognito",
      "zone": "identity",
      "name": "Amazon Cognito",
      "svc": "Amazon Cognito",
      "kind": "service | db | actor | external | tool",
      "status": "now | later | tbd",
      "facts": ["user pool issues RS256 JWTs", "groups map to roles"],
      "links": ["web-app", "gateway"],
      "sourceRefs": ["design-doc.md#identity"]
    }
  ],
  "actors": [{ "id": "user", "name": "Store clerk" }],
  "boundaries": [
    { "id": "acct-main", "name": "Our AWS account", "kind": "acct | tbd", "contains": ["web", "orders", "cognito"] }
  ],
  "flows": [
    {
      "id": "main-request",
      "name": "A new order from start to end",
      "steps": [
        { "n": 1, "from": "user", "to": "cognito", "label": "sign in · code + PKCE", "what": "..." }
      ]
    }
  ],
  "tourPlan": [
    { "covers": [1], "path": ["identity"], "focus": "cognito" },
    { "covers": [2, 3], "path": ["identity", "web"], "focus": "web-app" }
  ],
  "decisions": ["The order service calculates totals, not the web app"],
  "openQuestions": ["Which cloud account hosts the Billing API?"],
  "acronyms": { "PKCE": "Proof Key for Code Exchange" }
}
```

Rules:
- `zones`: 4 to 8. Each zone is one building on the Overview map. `cell` is its position on an isometric grid: integers, with x and y from 0 to 3. Neighbors in `roads` should sit in adjacent cells, so the roads stay short and don't cross.
- `components`: every box that appears in any diagram. A component may have `"zone": null` when it belongs to no Overview building (delivery tooling, environments, CI). It still shows in diagrams, the panel and the glossary. Ids are kebab-case and unique across zones, components and actors. `facts` are short claims taken from the sources. Writers use only these facts plus what the sources say, so put every relevant detail here.
- `status`: `later` = planned after the first version. `tbd` = not decided yet. Both render dashed with a "Later" tag.
- `boundaries[].contains` holds zone ids, component ids, or both in one array. A zone id means every component of that zone. Put each component in at most one boundary. In the example, `web` and `orders` are zone ids and `cognito` is a component id.
- `flows[0]` is the main request. It drives the tour and the numbered arrows in the Technical diagram. Number its steps 1..N, in time order.
- `tourPlan`: 6 to 10 tour steps, in order. `covers` lists the `flows[0]` step numbers each tour step explains; together they cover 1..N exactly once, in order.
  - Diagram agents light an edge in tour step k (`tour: [k]`, 0-based) when it carries a flow step listed in `tourPlan[k].covers`.
  - The tour agent writes the texts for the same steps.
  - This lets the diagram agents and the tour agent work in parallel.

## content/<zone>.json (writers)

```json
{
  "zone": {
    "id": "identity", "name": "Identity", "sub": "Amazon Cognito", "svc": "Sign-in",
    "tag": "One line: what this area does.",
    "lv": { "b": "...", "i": "...", "t": "..." },
    "docs": ["cognito", "cognitoGuide"]
  },
  "components": [
    {
      "id": "cognito",
      "name": "Amazon Cognito",
      "sub": "Sign-in and roles",
      "svc": "Amazon Cognito",
      "tag": "One line for the glossary card.",
      "lv": { "b": "...", "i": "...", "t": "..." },
      "code": "optional snippet shown at the technical level",
      "tables": [{ "title": "Roles", "cols": ["Role", "Read", "Write"], "rows": [["admin", "yes", "yes"]] }],
      "docs": ["cognito", "cognitoJwt"],
      "links": ["web-app", "gateway"],
      "img": "cognito"
    }
  ]
}
```

The root node (the whole system) is written by the first writer, in `content/_system.json`, as `{ "zone": { "id": "<model.system.id>", "name", "sub", "svc", "tag", "lv", "docs", "img": "hero" }, "components": [ … ] }`. Its `components` holds the components with `"zone": null`.

## docs.json (docs agent)

```json
{
  "cognito": { "t": "Amazon Cognito: product page", "url": "https://aws.amazon.com/cognito/", "ok": true, "checked": "2026-12-23" }
}
```

Only entries with `ok: true` reach the site. Keys are camelCase.

## terms.json (glossary agent)

```json
[{ "term": "JWT", "aka": "token bearer", "def": "A signed token that carries who you are and your roles.", "node": "cognito", "docs": ["cognitoJwt"] }]
```

Every component already gets a glossary card built from its `name`, `svc` and `tag`. `terms.json` adds the concepts that are not boxes: acronyms, protocols, patterns, and "X vs Y" confusions.

## tour.json (tour agent)

```json
[
  {
    "path": ["identity"],
    "focus": "cognito",
    "lv": {
      "b": "The clerk signs in. Amazon Cognito checks who they are and gives their browser a token.",
      "i": "...",
      "t": { "text": "Sign-in and token.", "steps": [{ "n": [1], "text": "..." }] }
    },
    "callout": { "label": "Example", "title": "Approval needed", "body": "update_order · id 12 → \"Order form\"" }
  }
]
```

- `path`: zone ids, for the dot that moves on the Overview map. The last one is lit.
- `focus`: the node whose panel opens at this step.
- `t.steps[].n`: the arrow numbers (from `flows[0]`) that this step explains.
- `callout` is optional. Use it at most twice in a tour.

## diagrams/<level>.json (diagram agents)

```json
{
  "w": 1890, "h": 1410,
  "groups": [
    { "id": "g-web", "node": "web", "kind": "acct | tbd", "end": false,
      "x": 330, "y": 230, "w": 300, "h": 460, "t": "Web app", "s": "Order screens and sign-in" }
  ],
  "boxes": [
    { "id": "web-box", "node": "web-app", "kind": "actor | db", "later": false, "legend": false,
      "x": 350, "y": 400, "w": 260, "h": 90, "t": "Order screens", "s": "Create and track orders", "note": "optional text for this box only" }
  ],
  "edges": [
    { "f": "web-box", "fa": "r", "fo": -25, "to": "order-service", "ta": "l", "tof": 0, "mx": 590, "my": null,
      "pts": [[610, 420], [650, 420]], "l": "POST /orders", "lp": [630, 410], "n": 3,
      "dash": false, "tour": [2, 3], "back": [8], "legend": false }
  ]
}
```

Groups:
- `node` makes the group title clickable; it opens that node's panel.
- `kind: "acct"` draws a heavy dashed boundary. Use it for any decided boundary: an account, a repository, a host project. `kind: "tbd"` draws a grey dashed "boundary to be decided".
- `end: true` right-aligns the title. Use it when an arrow enters the group's top-left corner.

Boxes:
- `node` links the box to a node, which makes it clickable. Leave `node` out for boxes with no details.
- `kind: "actor"` is a pill (people). `kind: "db"` is a cylinder (data stores). Leave `kind` out for plain boxes.
- `later: true` draws the box dashed, with a "Later" tag.
- `legend: true` marks the boxes and edges that only explain the notation.

Edges:
- Sides (`fa`, `ta`) are `l`, `r`, `t` or `b`.
- `fo` and `tof` offset the anchor along the side, in pixels from its center.
- `mx` and `my` set where the middle segment of an auto-routed edge runs.
- `pts` overrides auto-routing with an explicit orthogonal polyline. Its first point must touch the `f` box and its last point the `to` box.
- `l` is the label. `lp` is the label's center; without it the label sits at the middle of the longest segment.
- `n` is the step number from `flows[0]`. Use it at the Technical level only.
- `tour` lists the tour step indexes (0-based) that light this edge. `back` lists the steps where it animates in reverse (responses).

Levels:
- `i` = Intermediate.
- `t` = Technical: numbered steps, plus security and delivery groups.
- `s` = System: a static, draw.io-style picture with boundaries and no numbers or tour.

The Overview level (`b`) has no diagram file. It is the isometric map of `model.zones` and `model.roads`.

## data.js (assembled)

`${CLAUDE_PLUGIN_ROOT}/scripts/assemble.mjs` merges everything into:

```js
window.EXPLORER = {
  meta: { title, intro, draft, footer, generated, sources },   // sources: model.json "sources" (strings), may be empty
  root: "system",
  nodes: [ /* system, zones (zone: true, cell), components (parent = zone id) */ ],
  zones: [{ id, cell }], roads: [[a, b]],
  docs: { key: { t, url } },
  terms: [ ... ],
  tour: [ ... ],
  diagrams: { i: {...}, t: {...}, s: {...} },
  images: { mode: "webp | svg | none" }
};
```

Each node gets: `id, parent, zone, name, sub, svc, tag, img, docs, links, lv {b,i,t}`, plus `code` and `tables` when present. `assemble.mjs` fails, and lists the problems, when a diagram box points at a missing node, a doc key is missing or not ok, or a tour step points at an unknown zone or node.
