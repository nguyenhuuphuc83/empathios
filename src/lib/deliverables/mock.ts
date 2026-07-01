import type { Ontology } from "../ontology";
import type { DeliverableDef } from "./registry";
import type { GeneratedContent, Section } from "./content";

/**
 * Deterministic, offline generator. It does NOT try to be as good as Claude —
 * it exists so the full ontology -> question -> deliverable -> render flow works
 * without an API key. It still draws every fact from the ontology + answers,
 * so it demonstrates the grounding principle faithfully.
 */
export function mockGenerate(
  def: DeliverableDef,
  o: Ontology,
  a: Record<string, string>,
): GeneratedContent {
  const audience = a.prospectName || a.audience || a.campaign || "your team";
  const primaryOffering = o.offerings[0];
  const vps = o.valuePropositions;

  const differentiators: Section = {
    heading: "Why " + o.company.name,
    bullets: vps.length
      ? vps.map((v) => `${v.headline} — ${v.description}`)
      : o.offerings.flatMap((off) => off.valueProps).slice(0, 5),
  };

  const proof: Section | null = o.customerProof.length
    ? {
        heading: "Proof",
        bullets: o.customerProof.map(
          (c) => `${c.name}${c.industry ? ` (${c.industry})` : ""}: ${c.outcome}${c.quote ? ` — "${c.quote}"` : ""}`,
        ),
      }
    : null;

  const pricingTable = (): Section | null => {
    if (!primaryOffering?.pricePoints.length) return null;
    return {
      heading: "Pricing",
      table: {
        caption: `${primaryOffering.name} — ${primaryOffering.pricingModel ?? "pricing"}`,
        columns: ["Plan", "Price", "Notes"],
        rows: primaryOffering.pricePoints.map((p) => [
          p.name,
          `${p.price}${p.unit ? ` ${p.unit}` : ""}`,
          p.notes ?? "",
        ]),
      },
    };
  };

  const base = (title: string, sections: (Section | null)[], cta?: string): GeneratedContent => ({
    title,
    subtitle: o.company.tagline,
    summary: `Prepared by ${o.company.name} for ${audience}. ${o.company.description}`,
    sections: sections.filter((s): s is Section => Boolean(s)),
    callToAction: cta,
  });

  switch (def.key) {
    case "sales-proposal":
    case "deal-proposal": {
      const needs = a.needs || a.dealScope || "";
      return base(
        `Proposal for ${audience}`,
        [
          { heading: "Executive summary", body: `${o.company.name} proposes ${primaryOffering?.name ?? "a tailored engagement"} to help ${audience} ${needs ? `address: ${needs}` : "reach its goals"}.` },
          needs ? { heading: "Your situation", body: needs } : null,
          primaryOffering
            ? { heading: "Proposed solution", body: primaryOffering.description, bullets: primaryOffering.features.slice(0, 6) }
            : null,
          differentiators,
          proof,
          pricingTable(),
          { heading: "Next steps", body: a.budgetTimeline || a.closeDate || "Let's schedule a 30-minute working session to align on scope and timeline." },
        ],
        "Book a working session",
      );
    }
    case "quotation": {
      const pt = pricingTable();
      return base(
        `Quotation for ${audience}`,
        [
          { heading: "Overview", body: `Quotation from ${o.company.name} for: ${a.lineItems || "the requested items"}.` },
          pt ?? { heading: "Pricing", body: "Pricing available on request." },
          { heading: "Terms", body: a.validity || "This quotation is valid for 30 days from the date of issue." },
        ],
        "Approve this quote",
      );
    }
    case "credentials":
      return base(
        `${o.company.name} — Credentials`,
        [
          { heading: "Who we are", body: `${o.company.description}${o.company.mission ? ` Our mission: ${o.company.mission}` : ""}` },
          { heading: "What we do", bullets: o.offerings.map((off) => `${off.name} — ${off.description}`) },
          differentiators,
          proof,
          { heading: "How to engage", body: a.emphasis || "Reach out for a tailored walkthrough of how we can help." },
        ],
        "Start a conversation",
      );
    case "landing-page":
      return base(
        a.keyMessage || o.company.tagline || `Meet ${o.company.name}`,
        [
          { heading: o.company.tagline || o.company.name, body: a.keyMessage || o.company.description },
          { heading: "What you get", bullets: (primaryOffering?.features ?? vps.map((v) => v.headline)).slice(0, 6) },
          proof,
          { heading: "Common questions", bullets: (o.personas[0]?.objections ?? []).map((ob) => `“${ob}” — we've got you covered.`) },
        ],
        a.campaign ? `Claim: ${a.campaign}` : "Get started",
      );
    case "newsletter-email":
      return base(
        a.topic ? String(a.topic).slice(0, 60) : `News from ${o.company.name}`,
        [
          { heading: "Hi there,", body: a.topic || "Here's what's new." },
          differentiators,
          proof,
        ],
        "Read more",
      );
    case "social-post": {
      const topic = a.topic || o.company.tagline || o.company.description;
      const platforms = (a.platforms || "LinkedIn, X, Instagram").split(",").map((p) => p.trim());
      return base(
        `Social posts: ${String(topic).slice(0, 40)}`,
        platforms.map<Section>((plat) => ({
          heading: plat,
          body: `${topic} — ${vps[0]?.description ?? o.company.description}`,
          bullets: [`#${o.company.name.replace(/\s+/g, "")}`, "#GoToMarket"],
        })),
      );
    }
    case "presentation": {
      const slides: Section[] = [
        { heading: a.topic || `${o.company.name} overview`, body: "Title slide." },
        { heading: "The problem", bullets: o.icps[0]?.painPoints ?? o.personas[0]?.challenges ?? [] },
        { heading: "Our approach", body: primaryOffering?.description ?? o.company.description },
        differentiators,
        proof ?? { heading: "Momentum", body: "Trusted by teams like yours." },
        { heading: "Next steps", body: a.goal || "Let's talk." },
      ];
      return base(a.topic || `${o.company.name} — Presentation`, slides, "Let's talk");
    }
    case "ebook":
      return base(
        a.topic || `A guide by ${o.company.name}`,
        [
          { heading: "Introduction", body: a.angle || o.company.description },
          { heading: "Chapter 1 — The landscape", bullets: o.markets.flatMap((m) => m.trends).slice(0, 5) },
          { heading: "Chapter 2 — What good looks like", bullets: (o.icps[0]?.desiredGains ?? []).slice(0, 5) },
          differentiators,
          { heading: "How we help", body: primaryOffering?.description ?? o.company.description },
        ],
        "Talk to us",
      );
    default:
      return base(def.label, [differentiators, proof]);
  }
}
