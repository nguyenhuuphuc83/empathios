# Credence — Vision & Product Strategy

## What Credence is

Credence is an all-in-one, AI-powered **sales, marketing, and go-to-market (GTM) deliverable engine**. It turns a single, curated body of company knowledge — the **ontology** — into finished, on-brand deliverables on demand: proposals, quotations, credentials, landing pages, emails, social posts, presentations, and publications.

The wedge is not "AI writes marketing copy." Generic AI writing tools already exist and they all share the same failure mode: they hallucinate, drift off-brand, and require the operator to re-supply the same context every single time. Credence's thesis is that **the context problem is the product**. Solve grounding once — as a reusable, governed source of truth — and every deliverable downstream becomes faster, more accurate, and more consistent.

## The core insight: ground once, generate everywhere

Two layers, cleanly separated:

1. **Ontology (know)** — the single source of truth. Grounded facts about the company: what it sells, at what price, to whom, why it wins, how it sounds, and what it must never say. Curated once, maintained deliberately, versioned over time.

2. **Deliverables (make)** — the outputs. The user selects a deliverable type; the system asks a small set of type-specific questions; it then generates the artifact **strictly grounded in the ontology** and rendered through the right template.

```
                 ┌──────────────────────────────┐
                 │          ONTOLOGY            │  single source of truth
                 │  company · offerings ·       │  (facts, pricing, ICP,
                 │  pricing · ICP · personas ·  │   personas, brand, proof,
                 │  proof · brand · guardrails  │   guardrails)
                 └───────────────┬──────────────┘
                                 │ grounds every generation
        pick a type → answer targeted questions → generate → render
                                 │
   ┌─────────────┬──────────────┼──────────────┬───────────────┐
   ▼             ▼              ▼              ▼               ▼
 Proposal    Quotation     Landing page   Presentation     Ebook …
 (document)  (document +   (HTML)         (PPTX)           (document)
             pricing table)
```

## Why this wins

- **Accuracy by construction.** The model may only assert facts present in the ontology. Pricing, claims, and proof come from a governed store, not from the model's imagination.
- **Consistency at scale.** Brand voice, guardrails, and approved claims are enforced on every deliverable, by every user, every time.
- **Speed.** A rep produces a tailored, correct proposal in minutes instead of hours — because the "boring 80%" (who we are, why we win, pricing, proof) is already known and reused.
- **Governance.** Marketing/legal curate the ontology and guardrails once; the whole org inherits them. Prohibited claims can be centrally banned.
- **Compounding value.** Every improvement to the ontology improves *all* future deliverables at once.

## Target user (this build)

A **single organization** using Credence as an internal GTM engine — a startup or scale-up whose sales and marketing teams want fast, on-brand, accurate collateral without reinventing context each time. (Multi-tenant SaaS and agency multi-client modes are natural later expansions — see the roadmap.)

## Deliverables in scope

**Sales:** Sales Proposal · Deal Proposal · Quotation
**Marketing:** Credentials · Websites & Landing Pages · Newsletter & Email (HTML) · Social Posts · Presentations · Ebooks & Publications

The list is intentionally open-ended. Adding a deliverable is a registry entry (questions + a generation brief) plus, where needed, a renderer — see `03-deliverables.md`.

## What "grounded" means in practice (the guardrails)

- Every factual claim must trace to the ontology. No invented products, prices, stats, or customers.
- Customer proof / case studies may be cited **only** from the ontology's proof list.
- Brand voice, tone, do's/don'ts, and prohibited claims are enforced on every generation.
- When a fact is missing, the system writes around it — it never fabricates.

These are encoded in the system prompt today and become an explicit review/approval gate in production (see the roadmap).

## Non-goals (for now)

- Not a CRM. Credence produces deliverables; it integrates with the CRM rather than replacing it.
- Not a generic chatbot. It is a structured, deliverable-first workflow.
- Not a design tool. It produces content + structured templates; deep visual design is delegated to renderers and (optionally) design MCPs.
