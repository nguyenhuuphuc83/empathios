# Roadmap

Phased plan from the current prototype to a production single-org GTM engine (and beyond). Each phase is shippable on its own.

## Phase 0 — Prototype (this build) ✅

- Single-org ontology as the source of truth, with a validated editor.
- Deliverable registry (9 types across Sales & Marketing) with per-type question sets.
- Grounded generation: Claude via a forced structured tool call, with a deterministic offline mock fallback.
- Renderer-agnostic `GeneratedContent` contract + shipped **document** template (brand-themed, print-to-PDF).
- End-to-end flow: pick → answer → generate → view/export; history.

**Outcome:** the core loop (ontology → question → deliverable) is real and demonstrable end-to-end, online or offline.

## Phase 1 — Make the ontology first-class

- Structured section-by-section ontology editor (add/edit/reorder offerings, personas, proof, …) replacing the JSON editor.
- Postgres + Prisma via the normalized schema (`04-data-model.md`); reimplement `store.ts` behind the same API.
- Ontology **versioning**: diff, history, rollback.
- Assisted onboarding: import from website/deck/existing collateral → propose a draft ontology for human approval.

## Phase 2 — Trust & governance

- Auth + roles (admin / editor / contributor); restrict guardrails & pricing to privileged roles.
- **Human review/approval gate**: a deliverable is `draft → in_review → approved` before it's "final"; capture reviewer + notes.
- **Provenance**: record which ontology rows each deliverable used; when a fact changes, flag affected live deliverables for re-review.
- Prompt-injection hygiene on any ontology text ingested from external sources.
- Audit trail across ontology edits and deliverable generations.

## Phase 3 — Renderers & channels

- Additional templates consuming the same `GeneratedContent`: **HTML email**, **landing page**, **PPTX**, **DOCX/PDF export**.
- **Design MCP integration** (hybrid): route design-rich decks/social to Canva/Figma MCPs (populate brand templates, export assets) while keeping structured docs in-house.
- Social scheduling / distribution via 3rd-party MCPs where useful.
- Per-brand theme tokens applied consistently across every renderer.

## Phase 4 — Intelligence & iteration

- **Regenerate / refine** a deliverable (section-level edits, "make it shorter", "more technical") — still grounded.
- Variants & A/B (e.g. three landing-page angles) with the propose-then-pick pattern.
- Deliverable quality checks: automated guardrail/claim validation pass before review; flag any claim not traceable to the ontology.
- Analytics: which offerings/proof/value-props actually get used → feeds ontology curation.

## Phase 5 — Scale-out

- **Multi-tenant SaaS**: scope by `orgId`, tenant-aware auth, billing, self-serve onboarding.
- **Agency multi-client**: one operator managing many client "brands" (workspaces), each its own ontology.
- Integrations: CRM (pull opportunity/account context into the wizard), DAM, marketing automation.
- Managed-agent workflows for long-running, multi-deliverable campaigns.

## Guiding principles across phases

1. **Grounding is sacred.** Never trade accuracy for fluency. Every claim traces to the ontology; when in doubt, generalize, don't fabricate.
2. **Content ≠ presentation.** Keep the `GeneratedContent` contract stable; add renderers, don't fork generators.
3. **Curate once, benefit everywhere.** The ontology is the highest-leverage surface — invest in making it easy to keep correct and trusted.
4. **Human-in-the-loop where stakes are high.** Ontology changes and outbound deliverables get review; the system assists, humans approve.
5. **Every phase ships.** No big-bang rewrite — the `store.ts` boundary and the content contract make each step incremental.
