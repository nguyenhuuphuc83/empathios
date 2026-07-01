import type { Ontology } from "../ontology";
import type { DeliverableDef } from "./registry";

/**
 * Turns the ontology into a compact, grounded context block. The whole point of
 * Credence: the model may ONLY use facts from here. Kept as readable text
 * (rather than raw JSON) so the model treats it as authoritative source
 * material, not schema to fill in.
 */
export function ontologyToContext(o: Ontology): string {
  const lines: string[] = [];
  const push = (s: string) => lines.push(s);

  push(`# COMPANY`);
  push(`Name: ${o.company.name}`);
  if (o.company.tagline) push(`Tagline: ${o.company.tagline}`);
  if (o.company.industry) push(`Industry: ${o.company.industry}`);
  if (o.company.mission) push(`Mission: ${o.company.mission}`);
  push(`About: ${o.company.description}`);
  if (o.company.website) push(`Website: ${o.company.website}`);

  if (o.offerings.length) {
    push(`\n# OFFERINGS`);
    for (const off of o.offerings) {
      push(`## ${off.name}${off.category ? ` (${off.category})` : ""}`);
      push(off.description);
      if (off.pricingModel) push(`Pricing model: ${off.pricingModel}`);
      if (off.pricePoints.length) {
        push(`Pricing:`);
        for (const p of off.pricePoints) {
          push(`  - ${p.name}: ${p.price}${p.unit ? ` ${p.unit}` : ""}${p.notes ? ` (${p.notes})` : ""}`);
        }
      }
      if (off.features.length) push(`Features: ${off.features.join("; ")}`);
      if (off.valueProps.length) push(`Value: ${off.valueProps.join("; ")}`);
    }
  }

  if (o.valuePropositions.length) {
    push(`\n# VALUE PROPOSITIONS`);
    for (const v of o.valuePropositions) {
      push(`- ${v.headline}: ${v.description}${v.proofPoints.length ? ` [proof: ${v.proofPoints.join("; ")}]` : ""}`);
    }
  }

  if (o.icps.length) {
    push(`\n# IDEAL CUSTOMER PROFILES`);
    for (const i of o.icps) {
      push(`- ${i.name}: ${i.description}${i.firmographics ? ` | ${i.firmographics}` : ""}`);
      if (i.painPoints.length) push(`  pains: ${i.painPoints.join("; ")}`);
      if (i.desiredGains.length) push(`  gains: ${i.desiredGains.join("; ")}`);
    }
  }

  if (o.personas.length) {
    push(`\n# PERSONAS`);
    for (const p of o.personas) {
      push(`- ${p.name} (${p.role})`);
      if (p.goals.length) push(`  goals: ${p.goals.join("; ")}`);
      if (p.challenges.length) push(`  challenges: ${p.challenges.join("; ")}`);
      if (p.objections.length) push(`  objections: ${p.objections.join("; ")}`);
    }
  }

  if (o.markets.length) {
    push(`\n# MARKETS`);
    for (const m of o.markets) {
      push(`- ${m.name}: ${m.description}${m.trends.length ? ` | trends: ${m.trends.join("; ")}` : ""}`);
    }
  }

  if (o.customerProof.length) {
    push(`\n# CUSTOMER PROOF (the ONLY proof/case-studies you may cite)`);
    for (const c of o.customerProof) {
      push(`- ${c.name}${c.industry ? ` (${c.industry})` : ""}: ${c.outcome}${c.quote ? ` — "${c.quote}"` : ""}`);
    }
  }

  push(`\n# BRAND`);
  push(`Voice: ${o.brand.voice}`);
  push(`Tone: ${o.brand.tone}`);
  if (o.brand.dos.length) push(`Do: ${o.brand.dos.join("; ")}`);
  if (o.brand.donts.length) push(`Don't: ${o.brand.donts.join("; ")}`);

  push(`\n# GUARDRAILS`);
  if (o.guardrails.approvedClaims.length) push(`Approved claims: ${o.guardrails.approvedClaims.join("; ")}`);
  if (o.guardrails.compliance.length) push(`Compliance: ${o.guardrails.compliance.join("; ")}`);
  if (o.guardrails.prohibited.length) push(`Never say / do: ${o.guardrails.prohibited.join("; ")}`);

  return lines.join("\n");
}

export function buildSystemPrompt(o: Ontology): string {
  return [
    `You are Credence, the go-to-market content engine for ${o.company.name}.`,
    `You produce polished, ready-to-send sales & marketing deliverables.`,
    ``,
    `NON-NEGOTIABLE RULES:`,
    `1. Ground every factual claim in the COMPANY ONTOLOGY below. Do not invent products, prices, statistics, customers, or capabilities that are not present in it.`,
    `2. When you lack a fact, write around it gracefully — never fabricate. It is better to be general than to make something up.`,
    `3. Obey the brand voice, tone, do's/don'ts, and guardrails exactly. Never use a prohibited claim.`,
    `4. Cite customer proof ONLY from the CUSTOMER PROOF section.`,
    `5. Return content that matches the requested JSON schema. Write real, final copy — not placeholders like "[insert X]".`,
    ``,
    `=== COMPANY ONTOLOGY (single source of truth) ===`,
    ontologyToContext(o),
  ].join("\n");
}

export function buildUserPrompt(
  def: DeliverableDef,
  answers: Record<string, string>,
): string {
  const answerLines = def.questions
    .map((q) => {
      const v = answers[q.id];
      return v && v.trim() ? `- ${q.label}: ${v.trim()}` : null;
    })
    .filter(Boolean)
    .join("\n");

  return [
    `Produce ${def.brief}.`,
    ``,
    `STRUCTURE GUIDANCE: ${def.structureHint}`,
    ``,
    `INPUTS FROM THE USER:`,
    answerLines || "(no additional inputs provided — rely on the ontology)",
    ``,
    `Write the finished deliverable now, tailored to these inputs and grounded in the ontology.`,
  ].join("\n");
}
