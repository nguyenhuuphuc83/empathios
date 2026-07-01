# Architecture

## Stack

- **Framework:** Next.js 14 (App Router) + TypeScript — one language across UI, server, and API; server components read data directly; route handlers own mutations.
- **Styling:** Tailwind CSS.
- **AI:** Anthropic Claude via `@anthropic-ai/sdk`, model `claude-opus-4-8`, using a **forced structured tool call** for schema-shaped output, validated with Zod.
- **Validation:** Zod — one schema per data shape, shared by the API, the store, and the generator.
- **Persistence (prototype):** a JSON file store (`src/lib/store.ts`) for zero-setup local runs.
- **Persistence (production target):** Prisma + Postgres (`prisma/schema.prisma`, `docs/04-data-model.md`).

## Layered design

```
┌───────────────────────────────────────────────────────────────┐
│ UI  (src/app/**)                                              │
│  Dashboard · Ontology editor · Deliverable wizard · Viewer   │
└───────────────┬───────────────────────────┬──────────────────┘
                │ server components read      │ client posts to
                │ via lib functions           │ route handlers
                ▼                             ▼
┌───────────────────────────────────────────────────────────────┐
│ API  (src/app/api/**)                                         │
│  PUT /api/ontology        POST /api/deliverables             │
└───────────────┬───────────────────────────┬──────────────────┘
                ▼                             ▼
┌───────────────────────────────────────────────────────────────┐
│ Domain  (src/lib/**)                                          │
│  ontology (schema + read/save)                               │
│  deliverables/                                               │
│    registry   — types, question sets, generation briefs      │
│    prompt     — ontology → grounded context; prompt builders  │
│    generate   — Claude (structured tool call) or mock         │
│    mock       — deterministic offline generator               │
│    content    — GeneratedContent schema (renderer-agnostic)   │
│  store        — persistence boundary (swap for Prisma)        │
└───────────────┬──────────────────────────────────────────────┘
                ▼
        Anthropic Claude API   +   JSON file store (.data/)
```

## Key design decisions

### 1. The ontology is the seam everything hangs off
`src/lib/ontology.ts` owns the Zod schema and the two operations that matter: `getOntology()` and `saveOntology()`. Every generator receives the parsed ontology; nothing else is a source of facts.

### 2. Generation output is renderer-agnostic
Generators never emit HTML or PPTX. They emit a single validated shape — `GeneratedContent` (`title`, `sections[]`, optional `table`, `callToAction`, …). A **template** turns that into a concrete format. The prototype ships one template (the on-screen/print "document" view); the plan adds HTML-email, landing-page, and PPTX renderers that consume the *same* shape. This keeps "what to say" (grounded, model-driven) cleanly separate from "how it looks" (deterministic, code-driven).

### 3. Structured output via a forced tool call
Rather than free-text-then-parse, the Claude path defines one tool (`emit_deliverable`) whose `input_schema` mirrors `GeneratedContent`, forces `tool_choice` to it, and validates the returned `input` with Zod. This is robust across SDK versions and guarantees a parseable, typed result. (Newer SDKs also offer `messages.parse` + structured outputs; the tool-call approach was chosen for version resilience.)

### 4. Graceful degradation — always runnable
If `ANTHROPIC_API_KEY` is unset, or any Claude call fails, generation falls back to a **deterministic local generator** (`mock.ts`) that still draws every fact from the ontology + answers. The whole ontology → question → deliverable → render loop is therefore explorable offline, and a transient API failure never breaks a user's flow. The viewer badges each deliverable with the engine that produced it (`Claude` vs `mock engine`).

### 5. Persistence behind a narrow boundary
All reads/writes go through `src/lib/store.ts` (`readOntologyRaw`/`writeOntologyRaw`, `list/get/createDeliverableRecord`). The prototype implements it over a JSON file; production reimplements the same five functions over Prisma/Postgres with no changes to callers.

## Request lifecycles

**Save ontology:** Ontology editor (client) → `PUT /api/ontology` → `saveOntology()` validates with Zod (422 on failure) → file store → next generation uses it.

**Create deliverable:** Wizard (client) collects answers → `POST /api/deliverables` → load ontology + registry def → required-field check (422) → `generateDeliverable()` (Claude or mock) → validate `GeneratedContent` → persist record → return `id` → client routes to the viewer, which renders via the document template themed with the ontology's brand color.

## Configuration

- `ANTHROPIC_API_KEY` — enables the Claude engine; absent ⇒ mock engine.
- `CREDENCE_MODEL` — model id, default `claude-opus-4-8`.

## Security & governance notes (prototype vs production)

The prototype is single-user and unauthenticated. Production adds auth, role-based curation of the ontology/guardrails, a human review/approval gate before a deliverable is "final," an audit trail, and prompt-injection hygiene on any ontology text that originates from external sources. See `05-roadmap.md`.
