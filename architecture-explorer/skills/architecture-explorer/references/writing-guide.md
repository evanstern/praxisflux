# Writing guide

Read this before writing any visible text: node texts, tour steps, glossary, labels or diagram subtitles.

The readers range from people with no architecture background to the engineers who will build the system. Each level serves one of them. All text is in American English.

## The three text levels

Each node has `lv.b`, `lv.i` and `lv.t`. The System diagram reuses `lv.t`.

### Overview (`b`): what it is and why it is there
- Use 2 or 3 sentences, about 30 to 60 words.
- Name the real piece ("Amazon Cognito", "the web app"). Then say in plain words what it does for the user or for the system.
- **No metaphors and no cute framing.** Avoid "think of it as a receptionist", "the brain", "a vault" and "the town". Readers found that childish.
- No jargon without an inline explanation. "a token (a signed pass that proves who you are)" is fine.

### Intermediate (`i`): how it works and what it connects to
- Use 3 to 5 sentences, about 50 to 100 words.
- Explain the mechanism, name the neighbors it talks to, and say what data passes between them.
- Name important constraints ("sessions expire after 8 hours") and say what is planned for later.
- **Make it clearly different from Technical:** no headers, ARNs, field names or config keys here.

### Technical (`t`): exactly how, for the engineer
- Use 60 to 140 words, dense and specific.
- Include protocols, headers, key schemas, config names, limits, failure modes, IAM, encryption, and what is still pending.
- You may use code identifiers. Explain each acronym on first use, or make sure the glossary covers it.
- Use `code` for a short snippet only when it really helps (a policy, a request shape). Keep it to 15 lines or fewer.
- Use `tables` for structured facts, such as a role matrix, product catalog or endpoint list. Put them at the Technical level only.

The three levels must agree with each other, with the diagrams and with the tour: the same names, the same flows, the same numbers.

## Rules for every text

- **Facts only from the sources.** Each claim must trace to `model.json` facts or to a source file.
  - When the sources don't decide something, write "To be decided:" or "Proposed:" and add it to `model.openQuestions`.
  - Never invent product features. When unsure whether a product does X, the docs agent checks the official documentation, or you mark it "to validate".
- **Model-agnostic and vendor-neutral wording** unless the sources fix a choice. Say "the model (Claude or others)", not "Claude does X".
- **Status words:**
  - "Later" means after the first version.
  - "To be decided" means not decided yet.
  - "Pending" means decided but not built.
  - Don't mark things the user has confirmed as "Later". When the user says a feature is certain, it is part of the design.
- **Expand acronyms** the first time they appear in a node's text, or give them a glossary term: PKCE, JWKS, RS256, VPC, IAM, KMS, OIDC, SAML, and so on.
- American spelling: "color", "catalog", "authorization".
- Sentence case for names and labels: "Order service", not "Order Service", unless it is a product name.
- Write about the system in the present tense: "The gateway checks the token."

## Short strings

- `tag`: 1 sentence of 8 to 16 words. It is the glossary definition.
- `sub`: 2 to 6 words, shown under the name.
- `svc`: the product or technology name ("AWS Lambda", "Next.js route handler").
- Diagram box `t`: 1 to 4 words.
- Diagram box `s`: up to about 60 characters, with fragments separated by " · ".
- Edge labels: 1 to 4 words, lower case. Name what travels ("token + role", "REST · /orders/*") or the action ("invoke Lambda").
- Group `t` is the layer name. Group `s` is the product or a short qualifier.

## Tour ("Watch a request")

- 6 to 10 steps that follow `flows[0]` from the user's first action to the final answer.
- **Every component in the main flow appears in at least one step.** The tour agent checks this.
- Each step has one text per level:
  - `b`: 1 or 2 sentences, plain, about the person: "The clerk asks Harbor to create an order for a customer."
  - `i`: 2 or 3 sentences that name the pieces involved.
  - `t`: a one-line summary plus numbered `steps`. Each step is one sentence that cites the arrow numbers (`n`) it explains. Together, the steps of the whole tour cover every number in `flows[0]`, in order.
- Use the same protagonist (a role from `model.actors`) and the same example request across all steps and levels.
- Add a `callout` only for a moment the reader must see, such as an approval card or an error. Use 2 at most.

## Glossary terms

- Add a term for every acronym and concept the texts use that is not a component.
- Add a term for every pair of things readers confuse ("Order status vs payment status", "Login tokens vs API keys").
- `def` is 1 to 3 plain sentences, with no metaphors.
- `aka`: search words, including common misspellings and related terms.
- `node`: the box that best shows it on the map.
- `docs`: 1 to 3 keys from `docs.json`.

## Documentation links

- Prefer the official product page plus the most relevant developer guide page.
- The docs agent verifies every URL (`${CLAUDE_PLUGIN_ROOT}/scripts/check_links.mjs`). Drop dead links; never guess a URL.
- Name links by what the reader gets: "Amazon API Gateway (developer guide)", "Amazon S3: product page".
