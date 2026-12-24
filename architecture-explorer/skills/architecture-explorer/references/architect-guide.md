# Architect guide

The architect agent reads every source and writes `work/model.json` (format in `data-contract.md`). Every later agent works only from the model and the sources, so the model must be complete and true.

## Read the sources

Sources can be design docs, PDFs, slides, meeting transcripts, code repositories (infra as code, service folders, API specs) or interview notes. For each source:
- **Design documents:** components, responsibilities, flows, decisions, constraints, "later" items, open questions.
- **Transcripts:** decisions and corrections. A later statement overrides an earlier one. Record who decided what only when it matters for a decision.
- **Code:**
  - Terraform, CDK, CloudFormation, Bicep, Pulumi and Kubernetes manifests give the deployed resources and their connections;
  - service folders and routes give the API surface;
  - `package.json`, `pyproject.toml` and similar give frameworks and versions (state versions from the code, never from memory).
- **A reference diagram the user provides:** use it only to judge the level of detail. Never copy its components, layout or content.

When sources disagree, the most recent one wins. Note the conflict in `openQuestions`.

List every input you used in `sources` (short human names such as "design doc v3" or "planning meeting transcript"). The footer shows them.

## Build the model

1. **System:** name, one-line tagline, audience, provider.
2. **Zones (4 to 8):** the layers a newcomer would name, for example identity, web app, API, services, data, integrations, security and operations.
   - Name each one in plain words ("Identity", "Web app"). Put the main product in `sub`.
   - Place them on the isometric grid so the main request crosses neighbor cells, roughly left to right and top to bottom, and the roads stay short.
3. **Components:** every deployable or conceptual piece that a diagram level will show. Include stores, queues, hooks, policies, external vendors, environments and delivery tooling for the Technical and System levels.
   - `facts`: 3 to 10 short, precise statements per component, each traceable to a source in `sourceRefs`.
   - `status`: `later` or `tbd` only when a source says so.
4. **Boundaries:** cloud accounts, VPCs, tenants, "to be decided" boundaries.
   - Use non-cloud boundary kinds too. For a repository-and-tooling subject, use "repository, host project, external services".
   - If the sources define no boundary, propose a boundary set. Base it on where each component lives or runs.
   - Write the proposal in `model-summary.md` as a judgment call, so the operator confirms it at Checkpoint A.
   - Leave `boundaries` empty only when no boundary would help a reader. Say so in `model-summary.md`.
5. **Flows:** `flows[0]` = the main user request, end to end, in 8 to 16 numbered steps.
   - Each step has `from`, `to`, a short arrow `label` and a one-line `what`.
   - Add secondary flows (an approval path, an error path, a deployment) as extra entries.
6. **Tour plan:** group the `flows[0]` steps into 6 to 10 tour steps (`tourPlan`).
   - Each step is one moment a newcomer can picture: "the clerk signs in", "the service checks stock", "a refund needs approval".
   - Set `path`: the zones the dot crosses on the Overview map; the last one is lit.
   - Set `focus`: the node whose panel opens.
7. **Decisions, open questions, acronyms.**

## Finish

- Run a quick self-check:
  - ids are unique and kebab-case;
  - every `links` and flow endpoint exists;
  - every zone has 1 to 9 components.
- Write `work/model-summary.md`: a list of zones with their components, plus the main flow steps. Add the boundaries, and each judgment call about them. The orchestrator shows it to the user for confirmation.
