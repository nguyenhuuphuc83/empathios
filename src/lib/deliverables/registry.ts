/**
 * The deliverable registry. Each entry declares:
 *  - which category it belongs to (Sales / Marketing)
 *  - the question set the wizard prompts for when this type is selected
 *  - a generation "brief" that tells the model what this artifact should be
 *
 * Adding a new deliverable type = adding an entry here. The ontology, the
 * generator, and the renderer are all shared, so a new type is mostly a matter
 * of the right questions + the right brief.
 */

export type QuestionType = "text" | "textarea" | "select";

export interface Question {
  id: string;
  label: string;
  type: QuestionType;
  placeholder?: string;
  help?: string;
  options?: string[]; // for select
  required?: boolean;
}

export interface DeliverableDef {
  key: string;
  label: string;
  category: "Sales" | "Marketing";
  blurb: string;
  /** A one-line instruction describing the artifact, injected into the prompt. */
  brief: string;
  /** Guidance to the model about structure/sections for this artifact type. */
  structureHint: string;
  questions: Question[];
}

export const DELIVERABLES: DeliverableDef[] = [
  {
    key: "sales-proposal",
    label: "Sales Proposal",
    category: "Sales",
    blurb: "A tailored proposal that maps our offering to a prospect's needs.",
    brief:
      "a persuasive B2B sales proposal addressed to a specific prospect, grounded strictly in the company ontology",
    structureHint:
      "Include: an executive summary, an understanding of the prospect's situation & goals, the proposed solution mapped to their needs, relevant proof (use only customer proof from the ontology), a clear pricing section (as a table if pricing is provided), and next steps / call to action.",
    questions: [
      { id: "prospectName", label: "Prospect / company name", type: "text", required: true, placeholder: "Northwind Logistics" },
      { id: "contactRole", label: "Primary contact & role", type: "text", placeholder: "Dana Kim, VP Operations" },
      { id: "targetPersona", label: "Which persona are we speaking to?", type: "select", help: "Pulled from your ontology personas.", options: [] },
      { id: "needs", label: "Their stated needs / pain points", type: "textarea", required: true, placeholder: "Manual dispatch, missed SLAs, no visibility across depots…" },
      { id: "offering", label: "Which offering(s) are we proposing?", type: "select", help: "Pulled from your ontology offerings.", options: [] },
      { id: "budgetTimeline", label: "Budget / timeline signals (optional)", type: "textarea", placeholder: "Wants to pilot in Q3; budget approved up to $60k/yr" },
    ],
  },
  {
    key: "deal-proposal",
    label: "Deal Proposal",
    category: "Sales",
    blurb: "A focused deal memo for a specific opportunity and commercial ask.",
    brief:
      "a concise deal proposal / deal memo for a specific opportunity, framing scope, commercials and mutual close plan",
    structureHint:
      "Include: the opportunity in one paragraph, scope of what's included, commercial terms (table), assumptions/exclusions, and a mutual action plan with dates.",
    questions: [
      { id: "prospectName", label: "Account name", type: "text", required: true },
      { id: "dealScope", label: "What's in scope for this deal?", type: "textarea", required: true },
      { id: "commercials", label: "Commercial ask (price, term, discount)", type: "textarea" },
      { id: "closeDate", label: "Target close date", type: "text", placeholder: "End of Q3" },
    ],
  },
  {
    key: "quotation",
    label: "Quotation",
    category: "Sales",
    blurb: "A clean, itemized price quote drawn from your pricing ontology.",
    brief: "a formal itemized price quotation",
    structureHint:
      "Keep it short. Include: a brief intro line, an itemized pricing TABLE (line item, qty, unit price, line total), a totals row, and validity/terms. Use pricing strictly from the ontology.",
    questions: [
      { id: "prospectName", label: "Bill-to / customer name", type: "text", required: true },
      { id: "lineItems", label: "Requested items & quantities", type: "textarea", required: true, placeholder: "12 × Pro seats, 1 × onboarding package" },
      { id: "validity", label: "Quote validity", type: "text", placeholder: "Valid for 30 days" },
    ],
  },
  {
    key: "credentials",
    label: "Credentials Deck",
    category: "Marketing",
    blurb: "A company credentials / capabilities overview.",
    brief: "a company credentials document that establishes credibility with a new prospect",
    structureHint:
      "Include: who we are, what we do, our differentiators (value propositions), representative outcomes (customer proof), and how to engage.",
    questions: [
      { id: "audience", label: "Who is this for?", type: "text", placeholder: "Enterprise procurement teams" },
      { id: "emphasis", label: "Anything to emphasize?", type: "textarea", placeholder: "Security posture, EU data residency…" },
    ],
  },
  {
    key: "landing-page",
    label: "Landing Page Copy",
    category: "Marketing",
    blurb: "Conversion-focused copy for a campaign landing page.",
    brief: "conversion-focused copy for a single marketing landing page",
    structureHint:
      "Model each section as a landing-page block: hero (heading = the H1, body = the subhead), a value/benefits section with bullets, a social-proof section (customer proof), an objection-handling section, and a final CTA. callToAction must be the primary button text.",
    questions: [
      { id: "campaign", label: "Campaign / offer", type: "text", required: true, placeholder: "Free 14-day pilot" },
      { id: "targetPersona", label: "Primary persona", type: "select", options: [] },
      { id: "keyMessage", label: "Single most important message", type: "textarea" },
    ],
  },
  {
    key: "newsletter-email",
    label: "Newsletter / Email",
    category: "Marketing",
    blurb: "A branded email — announcement, nurture, or newsletter.",
    brief: "a marketing email suitable for rendering as branded HTML",
    structureHint:
      "Keep it scannable. summary = the preview/preheader text. Sections should read as email blocks (intro, 1–3 short content blocks, one clear CTA). callToAction = the button label.",
    questions: [
      { id: "purpose", label: "Email purpose", type: "select", required: true, options: ["Product announcement", "Nurture / education", "Event invite", "Monthly newsletter"] },
      { id: "topic", label: "What's it about?", type: "textarea", required: true },
      { id: "targetPersona", label: "Audience persona", type: "select", options: [] },
    ],
  },
  {
    key: "social-post",
    label: "Social Post",
    category: "Marketing",
    blurb: "On-brand social copy, adaptable per platform.",
    brief: "a set of on-brand social media posts",
    structureHint:
      "Each section = one platform variant (LinkedIn, X/Twitter, Instagram caption). Put the post text in body and any hashtags as bullets. Respect platform length norms.",
    questions: [
      { id: "topic", label: "What are we posting about?", type: "textarea", required: true },
      { id: "platforms", label: "Platforms", type: "text", placeholder: "LinkedIn, X, Instagram" },
      { id: "goal", label: "Goal", type: "select", options: ["Awareness", "Engagement", "Traffic / clicks", "Recruiting"] },
    ],
  },
  {
    key: "presentation",
    label: "Presentation Outline",
    category: "Marketing",
    blurb: "A slide-by-slide deck outline ready for a PPTX renderer.",
    brief: "a slide-by-slide presentation outline",
    structureHint:
      "Each section = one slide (heading = slide title, bullets = slide bullets, body = speaker notes). Aim for 8–12 slides with a strong opener and a closing CTA slide.",
    questions: [
      { id: "topic", label: "Deck topic / title", type: "text", required: true },
      { id: "audience", label: "Audience", type: "text" },
      { id: "goal", label: "What should the audience do or believe after?", type: "textarea" },
    ],
  },
  {
    key: "ebook",
    label: "Ebook / Publication",
    category: "Marketing",
    blurb: "A long-form thought-leadership piece outline + copy.",
    brief: "a long-form ebook / thought-leadership publication",
    structureHint:
      "Include a compelling title, an intro, 4–6 chapters (each a section with prose + bullets), and a closing chapter that ties back to how the company helps. Educational first, promotional last.",
    questions: [
      { id: "topic", label: "Working title / theme", type: "text", required: true },
      { id: "audience", label: "Intended reader", type: "text" },
      { id: "angle", label: "Point of view / thesis", type: "textarea" },
    ],
  },
];

export function getDeliverable(key: string): DeliverableDef | undefined {
  return DELIVERABLES.find((d) => d.key === key);
}
