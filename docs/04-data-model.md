# Data model — prototype vs production

## Prototype (implemented): JSON file store

To keep the prototype runnable with zero external dependencies (no DB, no engine binaries), persistence is a small JSON file store behind a narrow interface.

- **`.data/ontology.json`** — the single ontology document (validated by `OntologySchema`).
- **`.data/deliverables.json`** — an array of generated deliverable records.

Access goes through `src/lib/store.ts`:

```ts
readOntologyRaw() / writeOntologyRaw(data)
listDeliverables() / getDeliverableRecord(id) / createDeliverableRecord(rec)
```

`DeliverableRecord`:

```ts
{ id, type, title, status, engine, inputs, content, error?, createdAt }
```

This boundary is the whole point: production swaps the *implementation* of these six functions for Prisma/Postgres without touching any caller.

## Production target: Prisma + Postgres

`prisma/schema.prisma` holds a minimal reference schema (an `Ontology` singleton + a `Deliverable` table) that backs the same store API. The **fully-normalized** production model below turns the ontology's JSON sections into first-class, queryable, governable tables.

### Why normalize in production

- **Governance & permissions** per entity (e.g. only legal edits `guardrails`, only RevOps edits `pricing`).
- **Versioning & audit** per entity — know who changed a price and when; roll back.
- **Reuse & references** — a deliverable can reference the exact offering/proof rows it used (traceability).
- **Querying** — "which deliverables cited the Northwind case study?", "show all proposals using deprecated pricing."

### Proposed tables

```
Organization (id, name, …)                 # one row in single-org; enables multi-tenant later

# --- Ontology, normalized ---
Company            (id, orgId, name, tagline, mission, description, industry, website)
Offering           (id, orgId, name, category, description, pricingModel)
PricePoint         (id, offeringId, name, price, unit, notes)
OfferingFeature    (id, offeringId, text)
OfferingValueProp  (id, offeringId, text)
ValueProposition   (id, orgId, headline, description)
ValuePropProof     (id, valuePropId, text)
Icp                (id, orgId, name, description, firmographics)
IcpPainPoint       (id, icpId, text)
IcpGain            (id, icpId, text)
Persona            (id, orgId, name, role)
PersonaGoal        (id, personaId, text)
PersonaChallenge   (id, personaId, text)
PersonaObjection   (id, personaId, text)
Market             (id, orgId, name, description)
MarketTrend        (id, marketId, text)
CustomerProof      (id, orgId, name, industry, outcome, quote)
Brand              (id, orgId, voice, tone, colorPrimary, colorSecondary, colorAccent)  # + BrandDo / BrandDont
Guardrail          (id, orgId, kind[approved|compliance|prohibited], text)

# --- Governance ---
OntologyVersion    (id, orgId, entityType, entityId, snapshot(json), editedBy, createdAt)

# --- Deliverables ---
Deliverable        (id, orgId, type, title, status, engine, createdBy, createdAt, updatedAt)
DeliverableInput   (id, deliverableId, questionId, value)
DeliverableContent (id, deliverableId, content(json))         # the GeneratedContent
DeliverableSource  (id, deliverableId, entityType, entityId)  # provenance: which facts were used
ReviewEvent        (id, deliverableId, reviewer, decision[approved|changes|rejected], notes, createdAt)

# --- Access ---
User               (id, orgId, email, role[admin|editor|contributor])
```

### Provenance (`DeliverableSource`)

A production-grade grounding story records *which ontology rows* a deliverable used, so a deliverable can be re-validated when the ontology changes (e.g. "3 live proposals cite a price you just changed — re-review?"). The prototype approximates this by storing the resolved `inputs`; the table makes it explicit and queryable.

### Migration path (mechanical)

1. Keep the `GeneratedContent` JSON on `DeliverableContent` (rendering is unchanged).
2. Reimplement the six `store.ts` functions against Prisma. Ontology read/write can compose the normalized tables back into the same `Ontology` shape the app already expects — so `getOntology()`/`saveOntology()` keep their signatures.
3. Add auth, roles, versioning, and the review gate as new surfaces; existing flows are untouched.

## Multi-tenancy note

Every production table carries `orgId`. The current build is single-org (one implicit organization). Flipping to multi-tenant SaaS is then a matter of scoping queries by `orgId` + tenant-aware auth — no reshaping of the ontology or deliverable model.
