# Deliverables — pipeline, registry & templates

## The pipeline

Every deliverable follows the same five steps:

```
1. SELECT     user picks a deliverable type (registry entry)
2. ASK        wizard renders that type's question set
               (some fields are populated from the ontology — personas, offerings)
3. GROUND     system prompt = grounding rules + ontology context block
4. GENERATE   Claude (forced structured tool call) → GeneratedContent
               (or the deterministic mock generator, offline)
5. RENDER     a template turns GeneratedContent into the output format
               (prototype: the "document" template, brand-themed + printable)
```

The uniform middle (`GeneratedContent`) is what lets one generator + one renderer serve many deliverable types.

## The registry (`src/lib/deliverables/registry.ts`)

Each deliverable type is one declarative entry:

```ts
{
  key: "sales-proposal",
  label: "Sales Proposal",
  category: "Sales",              // Sales | Marketing
  blurb: "…",                     // shown on the card
  brief: "a persuasive B2B sales proposal…",   // injected into the prompt
  structureHint: "Include: an executive summary, …",  // section guidance
  questions: [ { id, label, type, options?, required? }, … ],
}
```

`questions` drive the wizard. Fields whose options come from the ontology (e.g. `targetPersona`, `offering`) are resolved at render time in the wizard's server page.

### Shipped types

**Sales:** Sales Proposal (flagship, exercised end-to-end) · Deal Proposal · Quotation (renders a pricing table from the ontology).
**Marketing:** Credentials · Landing Page Copy · Newsletter/Email · Social Post · Presentation Outline · Ebook/Publication.

All nine generate today (via Claude when a key is set, otherwise the mock engine), because generation is uniform. What differs per type is the *brief*, the *questions*, and — in production — the *renderer*.

### Adding a new deliverable type

1. Add a registry entry (label, category, brief, structureHint, questions).
2. If it needs a bespoke output format, add a renderer (below).
That's it — the ontology, prompt builder, generator, and document renderer are shared.

## The content contract (`src/lib/deliverables/content.ts`)

Every generator returns `GeneratedContent`:

```ts
GeneratedContent {
  title: string
  subtitle?: string
  summary?: string           // executive summary / hook / email preheader
  sections: Section[]
  callToAction?: string
}
Section {
  heading: string
  body?: string              // paragraphs (blank-line separated)
  bullets?: string[]
  table?: { caption?, columns[], rows[][] }   // e.g. pricing / quote line items
}
```

This shape is deliberately generic. Sections map naturally to: proposal sections, slides (heading = title, bullets = slide bullets, body = notes), email blocks, landing-page blocks, ebook chapters, or platform-specific social variants — steered by each type's `structureHint`.

## Generation (`src/lib/deliverables/generate.ts`)

- **Claude path:** one tool `emit_deliverable` whose `input_schema` mirrors `GeneratedContent`; `tool_choice` forces it; the returned `input` is Zod-validated. Model `claude-opus-4-8`.
- **Mock path:** `mock.ts` — deterministic, offline, still grounded in the ontology + answers. Guarantees the prototype always runs and that a transient API failure degrades gracefully.

Both return `{ content, engine }`; `engine` is recorded and badged in the UI.

## Templates / renderers

A **template** consumes `GeneratedContent` and produces an output format. The separation means the model never has to know about HTML/PPTX quirks, and rendering is deterministic and testable.

| Template | Status | Consumes | Produces |
|---|---|---|---|
| **Document** (`components/DocumentView.tsx`) | shipped | GeneratedContent | on-screen + print-to-PDF page, brand-themed, with tables & CTA |
| HTML email | planned | same | responsive, inlined-CSS email HTML |
| Landing page | planned | same | section-based responsive page |
| PPTX | planned | same (sections = slides) | `.pptx` via a deck generator |
| DOCX / PDF | planned | same | formatted document export |

Because they all consume the same shape, a new renderer is additive — no change to the ontology, registry, or generators.

### Rendering strategy in production

- **In-house first** for structured/templated outputs (proposals, quotes, emails, web, decks): React/HTML templates, a PPTX library for decks, an email framework for HTML email, headless-browser print for PDF. Full control, no external dependency, brand tokens applied consistently.
- **Design MCPs where they add polish:** the environment exposes Canva/Figma MCPs. For design-rich decks or richly art-directed social assets, a renderer can hand `GeneratedContent` to a design MCP (e.g. populate a Canva brand template, or generate a Figma frame) and pull back the exported asset. The content contract stays the same; only the renderer changes. This is the hybrid the plan recommends: in-house for structured docs, MCP for design-heavy artifacts.

## Output & export (prototype)

Generated deliverables are viewable at `/deliverables/[id]` and exportable via **Print / Save as PDF** (print CSS hides the chrome and prints just the document). History is listed at `/deliverables`.
