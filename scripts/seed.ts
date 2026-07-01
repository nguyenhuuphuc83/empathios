import { writeOntologyRaw } from "../src/lib/store";
import type { Ontology } from "../src/lib/ontology";

// A realistic sample ontology so Credence is explorable the moment it boots.
// Replace via the in-app Ontology editor.
const ontology: Ontology = {
  company: {
    name: "Empathios",
    tagline: "Customer conversations, understood.",
    industry: "B2B SaaS — Customer Experience & AI",
    mission: "Help every support team turn raw conversations into clear, actionable understanding.",
    description:
      "Empathios is an AI customer-experience platform that reads across every support conversation — tickets, chat, calls, reviews — and surfaces the themes, risks, and opportunities that would otherwise stay buried. Teams get a live picture of what customers actually feel and need, without reading everything by hand.",
    website: "https://empathios.example.com",
  },
  offerings: [
    {
      name: "Empathios Core",
      category: "Product",
      description:
        "The conversation intelligence platform: connects to your helpdesk and channels, auto-tags themes and sentiment, and produces weekly voice-of-customer briefings.",
      pricingModel: "Subscription (per agent seat)",
      pricePoints: [
        { name: "Starter", price: "$29", unit: "per agent / month", notes: "Up to 10 agents, 3 channels" },
        { name: "Growth", price: "$59", unit: "per agent / month", notes: "Unlimited channels, custom themes, API" },
        { name: "Enterprise", price: "Custom", notes: "SSO, EU data residency, dedicated success manager" },
      ],
      features: [
        "Auto theme & sentiment tagging across all channels",
        "Weekly voice-of-customer briefing",
        "Escalation & churn-risk alerts",
        "Custom taxonomy for your product areas",
        "Helpdesk integrations (Zendesk, Intercom, Freshdesk)",
      ],
      valueProps: [
        "Cut manual ticket triage time",
        "See emerging issues days earlier",
        "Give product teams the raw voice of the customer",
      ],
    },
    {
      name: "Empathios Onboarding",
      category: "Service",
      description: "A guided 4-week onboarding that connects your channels, builds a custom theme taxonomy, and trains your team.",
      pricingModel: "One-off",
      pricePoints: [{ name: "Onboarding package", price: "$4,500", notes: "One-time, waived on annual Enterprise" }],
      features: ["Channel integration", "Custom taxonomy workshop", "Admin & analyst training"],
      valueProps: ["Live and delivering insight within 4 weeks"],
    },
  ],
  valuePropositions: [
    {
      headline: "Understand every customer, not just the loud ones",
      description: "Empathios reads 100% of conversations, so quiet-but-common issues surface before they become churn.",
      proofPoints: ["Analyzes tickets, chat, calls and reviews in one place"],
    },
    {
      headline: "From backlog to signal in a week",
      description: "Replace weeks of manual tagging with automatic themes your whole org can trust.",
      proofPoints: ["Auto-tagging accuracy validated against human reviewers"],
    },
  ],
  icps: [
    {
      name: "Scaling support orgs",
      description: "Companies whose support volume has outgrown manual review.",
      firmographics: "50–500 employees, B2B or B2C SaaS, 10+ support agents",
      painPoints: ["Can't read every ticket", "Insights are anecdotal", "Product hears customers late"],
      desiredGains: ["A trustworthy weekly read on customer sentiment", "Early warning on emerging issues"],
    },
  ],
  personas: [
    {
      name: "Head of Support",
      role: "Support / CX leader",
      goals: ["Prove CX impact to the exec team", "Reduce escalations", "Coach the team with real data"],
      challenges: ["Drowning in volume", "No time to read everything", "Hard to quantify sentiment"],
      objections: ["We already have a helpdesk with tags", "Will AI tagging actually be accurate?", "Is our customer data secure?"],
    },
    {
      name: "VP Product",
      role: "Product leader",
      goals: ["Prioritize the roadmap with real demand signal"],
      challenges: ["Support insights arrive too late and too anecdotal"],
      objections: ["How is this different from reading NPS verbatims?"],
    },
  ],
  markets: [
    {
      name: "Customer experience software",
      description: "Growing demand for AI that turns unstructured customer conversations into decisions.",
      trends: ["AI moving from deflection to understanding", "Consolidation of CX tooling", "Rising bar on data residency & privacy"],
    },
  ],
  customerProof: [
    {
      name: "Northwind SaaS",
      industry: "Project management",
      outcome: "Cut manual ticket triage by 60% and caught a billing bug 9 days earlier than usual.",
      quote: "We finally know what customers are telling us — all of them.",
    },
    {
      name: "Lumen Retail",
      industry: "E-commerce",
      outcome: "Identified a returns-policy confusion theme that, once fixed, reduced related tickets by a third.",
    },
  ],
  brand: {
    voice: "Confident, warm, plain-spoken. We sound like a smart colleague, not a vendor.",
    tone: "Professional but human. Clear over clever. Never hype-y.",
    colors: { primary: "#4f46e5", secondary: "#0f172a", accent: "#f59e0b" },
    dos: ["Lead with the customer outcome", "Use concrete numbers from real proof", "Keep sentences short"],
    donts: ["Don't use buzzwords like 'synergy' or 'revolutionary'", "Don't over-promise", "Don't disparage competitors by name"],
  },
  guardrails: {
    approvedClaims: [
      "Reads across tickets, chat, calls, and reviews",
      "Delivers a weekly voice-of-customer briefing",
      "EU data residency available on Enterprise",
    ],
    compliance: ["SOC 2 Type II", "GDPR-compliant data processing"],
    prohibited: [
      "Do not claim specific accuracy percentages unless present in the ontology",
      "Do not name customers beyond the customer proof list",
      "Do not guarantee revenue or churn outcomes",
    ],
  },
};

async function main() {
  await writeOntologyRaw(ontology);
  console.log("✓ Seeded ontology for", ontology.company.name, "→ .data/ontology.json");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
