# The Ontology — single source of truth

The ontology is the heart of Credence. It is the curated, structured set of facts every deliverable is generated from. This document describes its model, why each part exists, and how it's used and governed.

## Design principles

1. **Grounded, not generative.** The ontology holds *facts*, entered/curated by humans. The model consumes it; it never invents it.
2. **Structured, not a blob.** Distinct entities (offerings, personas, proof, …) so generators can pull exactly what a deliverable needs and so it can be governed field-by-field.
3. **One canonical copy.** Single-org ⇒ exactly one ontology. Everyone generates from the same facts.
4. **Voice + guardrails are first-class.** How the company sounds and what it must never say live *in* the ontology, so they're enforced everywhere automatically.

## The schema (implemented)

Defined and validated in `src/lib/ontology.ts` (Zod). Sections:

| Section | Holds | Used most by |
|---|---|---|
| `company` | name, tagline, mission, description, industry, website | every deliverable (identity, framing) |
| `offerings[]` | products/services: description, **pricing** (pricePoints), features, value props | proposals, quotations, credentials |
| `valuePropositions[]` | headline + description + proof points | proposals, landing pages, decks |
| `icps[]` | ideal customer profiles: firmographics, pain points, desired gains | proposals, targeting, ebooks |
| `personas[]` | role, goals, challenges, **objections** | proposals, emails, landing-page FAQ |
| `markets[]` | market context and trends | ebooks, thought leadership |
| `customerProof[]` | case studies: outcome + optional quote — **the only citable proof** | proposals, credentials, landing pages |
| `brand` | voice, tone, **colors**, do's, don'ts | every deliverable (styling + tone) |
| `guardrails` | approved claims, compliance notes, **prohibited** claims/actions | every deliverable (enforced) |

### Why these entities

- **Offerings + pricing** make quotations and proposal pricing sections *correct by construction* — the model quotes real numbers, never invented ones.
- **Personas' objections** let proposals/landing pages pre-empt real concerns rather than generic ones.
- **Customer proof as a closed list** is the guardrail against fabricated case studies — the #1 credibility risk in AI-generated sales content.
- **Brand colors** flow straight into the rendered document theme; **voice/tone/guardrails** flow into the system prompt.

## How the ontology reaches the model

`src/lib/deliverables/prompt.ts` renders the ontology into a compact, readable **context block** (headed sections, not raw JSON — so the model treats it as authoritative source material) and prepends the non-negotiable grounding rules:

> Ground every claim in the ontology · never fabricate · obey brand voice & guardrails · cite proof only from CUSTOMER PROOF · no placeholders.

The result is the system prompt for every generation. The user turn carries only the deliverable brief + the wizard answers.

## Governance model

- **Who edits:** in production, marketing/RevOps own the ontology; guardrails/approved-claims are restricted to an admin/legal role. (Prototype: a single JSON editor at `/ontology`, validated on save.)
- **Change discipline:** because one edit affects *all* future deliverables, ontology changes are the highest-leverage action in the system — versioning + review is part of the production plan (`05-roadmap.md`).
- **Validation:** every save is Zod-validated; invalid input is rejected with field-level errors (HTTP 422).

## Prototype editor vs production editor

Today the ontology is edited as one validated JSON document (fast to build, exposes the full model). The production plan replaces this with structured, section-by-section forms (add/edit/reorder offerings, personas, proof, etc.), inline validation, and versioning with diff/rollback.

## Extending the ontology

Adding a new fact type is: add a Zod sub-schema in `ontology.ts`, include it in the rendered context in `prompt.ts`, and (optionally) reference it from a deliverable's generation brief. No generator or renderer changes required.

## Future: ingestion & assisted curation

Curating an ontology by hand is the main onboarding cost. Planned accelerators (roadmap): import from website/deck/existing collateral, propose a draft ontology for human approval, and flag stale facts (e.g. pricing that hasn't changed in N months). The human-approval step is deliberate — the ontology's value is that it is *trusted*.
